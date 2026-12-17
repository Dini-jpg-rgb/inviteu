package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"backend-golang/internal/middleware"
	"backend-golang/internal/payment"
)

type MidtransNotificationPayload struct {
	OrderID           string `json:"order_id"`
	StatusCode        string `json:"status_code"`
	GrossAmount       string `json:"gross_amount"`
	SignatureKey      string `json:"signature_key"`
	TransactionID     string `json:"transaction_id"`
	TransactionStatus string `json:"transaction_status"`
	PaymentType       string `json:"payment_type"`
	FraudStatus       string `json:"fraud_status"`
}

type notificationResult struct {
	Status string `json:"status"`
}

var midtransAmountPattern = regexp.MustCompile(`^[0-9]+(\.[0-9]{1,2})?$`)

// MidtransNotification menerima dan memverifikasi notifikasi pembayaran Midtrans.
func MidtransNotification(
	pool *pgxpool.Pool,
	client *payment.MidtransClient,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil || client == nil {
			log.Printf("MIDTRANS WEBHOOK RECEIVED: %s %s", c.Request.Method, c.Request.URL.Path)
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Payment service is not configured",
			})
			log.Printf("Midtrans webhook: payment service is not configured")
			return
		}

		// Batasi ukuran request agar payload tidak terlalu besar.
		c.Request.Body = http.MaxBytesReader(
			c.Writer,
			c.Request.Body,
			1<<20,
		)

		body, err := io.ReadAll(c.Request.Body)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Invalid notification body",
			})
			return
		}

		var payload MidtransNotificationPayload
		if err := json.Unmarshal(body, &payload); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Invalid notification JSON",
			})
			return
		}

		payload.OrderID = strings.TrimSpace(payload.OrderID)
		payload.StatusCode = strings.TrimSpace(payload.StatusCode)
		payload.TransactionID = strings.TrimSpace(payload.TransactionID)
		payload.TransactionStatus = strings.ToLower(
			strings.TrimSpace(payload.TransactionStatus),
		)
		payload.FraudStatus = strings.ToLower(
			strings.TrimSpace(payload.FraudStatus),
		)

		// Gunakan nilai gross_amount asli dari payload untuk signature.
		if payload.OrderID == "" ||
			payload.StatusCode == "" ||
			payload.GrossAmount == "" ||
			payload.SignatureKey == "" ||
			payload.TransactionID == "" {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Required notification fields are missing",
			})
			return
		}

		if !midtransAmountPattern.MatchString(payload.GrossAmount) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Invalid gross_amount",
			})
			return
		}

		if !client.VerifyNotificationSignature(
			payload.OrderID,
			payload.StatusCode,
			payload.GrossAmount,
			payload.SignatureKey,
		) {
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid notification signature",
			})
			return
		}

		newStatus, recognized := mapMidtransStatus(
			payload.TransactionStatus,
			payload.FraudStatus,
		)
		if !recognized {
			// Jangan mengubah status untuk status provider yang belum didukung.
			// Beri tahu Midtrans bahwa request sudah diterima agar tidak
			// terus mengirim status yang handler ini belum tangani.
			c.JSON(http.StatusOK, gin.H{
				"status": "ignored",
				"reason": "Unsupported transaction status",
			})
			return
		}

		// Status sukses harus memiliki status_code 200.
		if newStatus == "paid" {
			if payload.StatusCode != "200" {
				c.JSON(http.StatusOK, gin.H{
					"status": "ignored",
					"reason": "Invalid success status code",
				})
				return
			}

			if payload.FraudStatus != "" && payload.FraudStatus != "accept" {
				c.JSON(http.StatusOK, gin.H{
					"status": "ignored",
					"reason": "Fraud status is not accepted",
				})
				return
			}
		}

		finalStatus, httpErrStatus, errMsg := applyMidtransPaymentUpdate(
			c.Request.Context(),
			pool,
			payload,
			newStatus,
		)
		if httpErrStatus != 0 {
			c.JSON(httpErrStatus, gin.H{
				"error": errMsg,
			})
			return
		}
		_ = finalStatus

		c.JSON(http.StatusOK, notificationResult{
			Status: "notification processed",
		})
	}
}

// CheckOrderPaymentStatus queries Midtrans Core API for the latest payment status
// of a partner's order and applies settlement/expiry/cancellation updates atomically.
func CheckOrderPaymentStatus(
	pool *pgxpool.Pool,
	client *payment.MidtransClient,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil || client == nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "Payment service is not configured",
			})
			return
		}

		userIDVal, ok := c.Get(middleware.UserIDKey)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Authentication required",
			})
			return
		}
		userID, ok := userIDVal.(int64)
		if !ok || userID <= 0 {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Invalid authenticated user",
			})
			return
		}

		orderID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || orderID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid order ID",
			})
			return
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 15*time.Second)
		defer cancel()

		var (
			paymentNumber string
			paymentStatus string
			orderStatus   string
			paymentMethod *string
		)
		err = pool.QueryRow(ctx, `
			SELECT p.payment_number, p.status, o.status, p.payment_method
			FROM payments p
			JOIN orders o ON o.id = p.order_id
			WHERE o.id = $1 AND o.user_id = $2
			ORDER BY p.id DESC
			LIMIT 1
		`, orderID, userID).Scan(&paymentNumber, &paymentStatus, &orderStatus, &paymentMethod)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Payment not found for this order",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve payment record",
			})
			return
		}

		if paymentStatus != "paid" && paymentStatus != "cancelled" && paymentStatus != "expired" {
			txStatus, checkErr := client.CheckTransactionStatus(paymentNumber)
			if checkErr == nil && txStatus != nil {
				txStatusLower := strings.ToLower(strings.TrimSpace(txStatus.TransactionStatus))
				fraudLower := strings.ToLower(strings.TrimSpace(txStatus.FraudStatus))
				if newStatus, recognized := mapMidtransStatus(txStatusLower, fraudLower); recognized {
					payload := MidtransNotificationPayload{
						OrderID:           paymentNumber,
						StatusCode:        strings.TrimSpace(txStatus.StatusCode),
						GrossAmount:       strings.TrimSpace(txStatus.GrossAmount),
						TransactionID:     strings.TrimSpace(txStatus.TransactionID),
						TransactionStatus: txStatusLower,
						PaymentType:       strings.TrimSpace(txStatus.PaymentType),
						FraudStatus:       fraudLower,
					}
					if payload.TransactionID != "" && payload.GrossAmount != "" {
						// Status sukses harus memiliki status_code 200.
		if newStatus == "paid" {
			if payload.StatusCode != "200" {
				c.JSON(http.StatusOK, gin.H{
					"status": "ignored",
					"reason": "Invalid success status code",
				})
				return
			}

			if payload.FraudStatus != "" && payload.FraudStatus != "accept" {
				c.JSON(http.StatusOK, gin.H{
					"status": "ignored",
					"reason": "Fraud status is not accepted",
				})
				return
			}
		}

		finalStatus, httpErrStatus, errMsg := applyMidtransPaymentUpdate(
							ctx,
							pool,
							payload,
							newStatus,
						)
						if httpErrStatus != 0 {
							c.JSON(httpErrStatus, gin.H{
								"success": false,
								"message": errMsg,
							})
							return
						}
						paymentStatus = finalStatus
					}
				}
			}
		}

		// Read latest status + remaining quota after update
		var remainingQuota int64
		_ = pool.QueryRow(ctx, `
			SELECT p.status, o.status, p.payment_method
			FROM payments p
			JOIN orders o ON o.id = p.order_id
			WHERE o.id = $1 AND o.user_id = $2
			ORDER BY p.id DESC
			LIMIT 1
		`, orderID, userID).Scan(&paymentStatus, &orderStatus, &paymentMethod)

		_ = pool.QueryRow(ctx, `
			SELECT COALESCE(SUM(GREATEST(invitation_quota - invitation_used, 0)), 0)
			FROM partner_packages
			WHERE user_id = $1
			  AND status = 'active'
			  AND (started_at IS NULL OR started_at <= CURRENT_TIMESTAMP)
			  AND (expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP)
		`, userID).Scan(&remainingQuota)

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Payment status checked",
			"data": gin.H{
				"order_id":        orderID,
				"payment_number":  paymentNumber,
				"payment_status":  paymentStatus,
				"order_status":    orderStatus,
				"payment_method":  paymentMethod,
				"remaining_quota": remainingQuota,
			},
		})
	}
}

func applyMidtransPaymentUpdate(
	parentCtx context.Context,
	pool *pgxpool.Pool,
	payload MidtransNotificationPayload,
	newStatus string,
) (string, int, string) {
		// Status sukses harus memiliki status_code 200.
		if newStatus == "paid" {
			if payload.StatusCode != "200" {
				return "", http.StatusOK, ""
			}
			if payload.FraudStatus != "" && payload.FraudStatus != "accept" {
				return "", http.StatusOK, ""
			}
		}

		ctx, cancel := context.WithTimeout(parentCtx, 10*time.Second)
		defer cancel()

		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			log.Printf("Midtrans webhook: begin transaction failed: %v", err)
			return "", http.StatusInternalServerError, "Could not begin payment transaction"
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var (
			paymentID          int64
			currentStatus      string
			paymentProvider    string
			currentAmount      string
			currentTransaction *string
		)

		err = tx.QueryRow(ctx, `
			SELECT
				id,
				status,
				COALESCE(payment_provider, ''),
				amount::text,
				provider_transaction_id
			FROM payments
			WHERE payment_number = $1
			FOR UPDATE
		`, payload.OrderID).Scan(
			&paymentID,
			&currentStatus,
			&paymentProvider,
			&currentAmount,
			&currentTransaction,
		)

		if errors.Is(err, pgx.ErrNoRows) {
			return "", http.StatusNotFound, "Payment not found"
		}
		if err != nil {
			log.Printf("Midtrans webhook: retrieve payment failed: %v", err)
			return "", http.StatusInternalServerError, "Could not retrieve payment"
		}

		if !strings.EqualFold(paymentProvider, "midtrans") {
			return "", http.StatusConflict, "Payment provider mismatch"
		}

		// Bandingkan nominal sebagai NUMERIC di PostgreSQL, bukan float64.
		var amountMatches bool
		err = tx.QueryRow(ctx, `
			SELECT $1::numeric = $2::numeric
		`, currentAmount, payload.GrossAmount).Scan(&amountMatches)
		if err != nil {
			return "", http.StatusBadRequest, "Could not validate payment amount"
		}
		if !amountMatches {
			return "", http.StatusConflict, "Payment amount mismatch"
		}

		// Jangan izinkan satu payment_number berpindah ke transaksi
		// Midtrans yang berbeda setelah transaction ID tersimpan.
		if currentTransaction != nil &&
			*currentTransaction != "" &&
			*currentTransaction != payload.TransactionID {
			return "", http.StatusConflict, "Transaction ID mismatch"
		}

		finalStatus := nextPaymentStatus(currentStatus, newStatus)
		responseJSON, err := json.Marshal(payload)
		if err != nil {
			return "", http.StatusInternalServerError, "Could not encode notification"
		}

		var paidAt any
		var expiredAt any

		paymentMethod := mapMidtransPaymentMethod(payload.PaymentType)

		if finalStatus == "paid" {
			paidAt = time.Now()
		}
		if finalStatus == "expired" {
			expiredAt = time.Now()
		}

		_, err = tx.Exec(ctx, `
    UPDATE payments
    SET
        status = $1::text,
        provider_transaction_id = COALESCE(
            provider_transaction_id,
            $2::text
        ),
        payment_method = CASE
            WHEN $3::text <> '' THEN $3::text
            ELSE payment_method
        END,
        provider_response = $4::jsonb,
        paid_at = CASE
            WHEN $1::text = 'paid' THEN COALESCE(paid_at, $5::timestamptz)
            ELSE paid_at
        END,
        expired_at = CASE
            WHEN $1::text = 'expired' THEN COALESCE(expired_at, $6::timestamptz)
            ELSE expired_at
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
`,
			finalStatus,
			payload.TransactionID,
			paymentMethod,
			string(responseJSON),
			paidAt,
			expiredAt,
			paymentID,
		)

		if err != nil {
			log.Printf("Midtrans webhook: update payment failed: %v", err)
			return "", http.StatusInternalServerError, "Could not update payment"
		}

		if finalStatus == "paid" {
			var orderID int64

			err = tx.QueryRow(ctx, `
				SELECT order_id
				FROM payments
				WHERE id = $1
			`, paymentID).Scan(&orderID)

			if err != nil {
				log.Printf("Midtrans webhook: retrieve order ID failed: %v", err)
				return "", http.StatusInternalServerError, "Could not retrieve order"
			}

			_, err = tx.Exec(ctx, `
				UPDATE orders
				SET status = 'paid',
					updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
				  AND status = 'pending'
			`, orderID)

			if err != nil {
				log.Printf("Midtrans webhook: update order failed: %v", err)
				return "", http.StatusInternalServerError, "Could not update order"
			}

			tierCaps := detectTierSchemaCapabilities(ctx, tx)

			type webhookOrderItemRow struct {
				itemOrderID     int64
				userID          int64
				orderItemID     int64
				itemType        string
				itemReferenceID int64
				invitationQuota int
				durationMonths  int
				invitationID    int64
				allowedTiers    []int16
			}

			itemQuery := `
				SELECT
					o.id,
					o.user_id,
					oi.id,
					oi.item_type,
					COALESCE(oi.item_reference_id, 0),
					COALESCE(oi.invitation_quota_snapshot, -1),
					COALESCE(oi.duration_months_snapshot, -1),
					COALESCE(oi.invitation_id, 0),
					ARRAY[]::SMALLINT[]
				FROM orders o
				JOIN order_items oi ON oi.order_id = o.id
				WHERE o.id = $1
				ORDER BY oi.id
				FOR UPDATE OF o, oi
			`
			if tierCaps.hasOrderItemTierSnapshot {
				itemQuery = `
					SELECT
						o.id,
						o.user_id,
						oi.id,
						oi.item_type,
						COALESCE(oi.item_reference_id, 0),
						COALESCE(oi.invitation_quota_snapshot, -1),
						COALESCE(oi.duration_months_snapshot, -1),
						COALESCE(oi.invitation_id, 0),
						COALESCE(oi.allowed_template_tiers_snapshot, ARRAY[]::SMALLINT[])
					FROM orders o
					JOIN order_items oi ON oi.order_id = o.id
					WHERE o.id = $1
					ORDER BY oi.id
					FOR UPDATE OF o, oi
				`
			}

			rows, err := tx.Query(ctx, itemQuery, orderID)
			if err != nil {
				log.Printf("Midtrans webhook: retrieve order items failed: %v", err)
				return "", http.StatusInternalServerError, "Could not retrieve order items"
			}

			orderItems := make([]webhookOrderItemRow, 0)
			for rows.Next() {
				var row webhookOrderItemRow
				err = rows.Scan(
					&row.itemOrderID,
					&row.userID,
					&row.orderItemID,
					&row.itemType,
					&row.itemReferenceID,
					&row.invitationQuota,
					&row.durationMonths,
					&row.invitationID,
					&row.allowedTiers,
				)
				if err != nil {
					rows.Close()
					return "", http.StatusInternalServerError, "Could not read order item"
				}
				orderItems = append(orderItems, row)
			}
			if err = rows.Err(); err != nil {
				rows.Close()
				log.Printf("Midtrans webhook: iterate order items failed: %v", err)
				return "", http.StatusInternalServerError, "Could not iterate order items"
			}
			rows.Close()

			itemCount := len(orderItems)
			for _, it := range orderItems {
				itemOrderID := it.itemOrderID
				userID := it.userID
				orderItemID := it.orderItemID
				itemType := it.itemType
				itemReferenceID := it.itemReferenceID
				invitationQuota := it.invitationQuota
				durationMonths := it.durationMonths
				invitationID := it.invitationID
				allowedTiers := it.allowedTiers

				switch itemType {
				case "package":
					if itemReferenceID <= 0 ||
						invitationQuota < 0 ||
						durationMonths <= 0 {
						log.Printf(
							"Midtrans webhook: invalid package entitlement data, orderID=%d itemID=%d",
							itemOrderID,
							orderItemID,
						)
						return "", http.StatusInternalServerError, "Package entitlement data is invalid"
					}

					if tierCaps.hasPartnerPackageTiers {
						if len(allowedTiers) == 0 && tierCaps.hasPackageTiersTable {
							if err = tx.QueryRow(ctx, `
								SELECT COALESCE(ARRAY_AGG(template_tier ORDER BY template_tier), ARRAY[]::SMALLINT[])
								FROM package_template_tiers
								WHERE package_id = $1
							`, itemReferenceID).Scan(&allowedTiers); err != nil {
								log.Printf("Midtrans webhook: fallback package tiers failed: %v", err)
								return "", http.StatusInternalServerError, "Could not resolve package template tiers"
							}
						}
						if len(allowedTiers) == 0 {
							log.Printf("Midtrans webhook: empty allowed_template_tiers for orderID=%d itemID=%d", itemOrderID, orderItemID)
							return "", http.StatusInternalServerError, "Package tier entitlement data is invalid"
						}

						_, err = tx.Exec(ctx, `
							INSERT INTO partner_packages (
								user_id,
								package_id,
								order_id,
								order_item_id,
								invitation_quota,
								invitation_used,
								started_at,
								expired_at,
								status,
								allowed_template_tiers
							)
							VALUES (
								$1, $2, $3, $4, $5, 0,
								CURRENT_TIMESTAMP,
								CURRENT_TIMESTAMP + ($6::integer * INTERVAL '1 month'),
								'active',
								$7
							)
							ON CONFLICT (order_item_id) DO NOTHING
						`,
							userID,
							itemReferenceID,
							itemOrderID,
							orderItemID,
							invitationQuota,
							durationMonths,
							allowedTiers,
						)
						if err != nil {
							log.Printf("Midtrans webhook: grant package entitlement failed: %v", err)
							return "", http.StatusInternalServerError, "Could not grant package entitlement"
						}

						purchasedMaxTier := maxTemplateTier(allowedTiers)
						if purchasedMaxTier > 0 {
							_, err = tx.Exec(ctx, `
								UPDATE partner_packages
								SET allowed_template_tiers = (
									SELECT ARRAY_AGG(DISTINCT t ORDER BY t)
									FROM unnest(allowed_template_tiers || $1::SMALLINT[]) AS t
								),
								updated_at = CURRENT_TIMESTAMP
								WHERE user_id = $2
								  AND status = 'active'
								  AND (started_at IS NULL OR started_at <= CURRENT_TIMESTAMP)
								  AND (expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP)
								  AND invitation_used < invitation_quota
								  AND COALESCE((SELECT MAX(x) FROM unnest(allowed_template_tiers) AS x), 0) < $3
							`, allowedTiers, userID, purchasedMaxTier)
							if err != nil {
								log.Printf("Midtrans webhook: automatic tier upgrade failed for user %d: %v", userID, err)
								return "", http.StatusInternalServerError, "Could not upgrade existing package tiers"
							}
						}
					} else {
						_, err = tx.Exec(ctx, `
							INSERT INTO partner_packages (
								user_id,
								package_id,
								order_id,
								order_item_id,
								invitation_quota,
								invitation_used,
								started_at,
								expired_at,
								status
							)
							VALUES (
								$1, $2, $3, $4, $5, 0,
								CURRENT_TIMESTAMP,
								CURRENT_TIMESTAMP + ($6::integer * INTERVAL '1 month'),
								'active'
							)
							ON CONFLICT (order_item_id) DO NOTHING
						`,
							userID,
							itemReferenceID,
							itemOrderID,
							orderItemID,
							invitationQuota,
							durationMonths,
						)
						if err != nil {
							log.Printf("Midtrans webhook: grant package entitlement failed: %v", err)
							return "", http.StatusInternalServerError, "Could not grant package entitlement"
						}
					}

				case "addon":
					if itemReferenceID <= 0 || invitationID <= 0 {
						log.Printf(
							"Midtrans webhook: invalid addon data, orderID=%d itemID=%d",
							itemOrderID,
							orderItemID,
						)
						return "", http.StatusInternalServerError, "Add-on entitlement data is invalid"
					}

					var billingType string
					err = tx.QueryRow(ctx, `
						SELECT billing_type
						FROM addons
						WHERE id = $1
					`, itemReferenceID).Scan(&billingType)

					if err != nil {
						log.Printf("Midtrans webhook: retrieve addon failed: %v", err)
						return "", http.StatusInternalServerError, "Could not retrieve add-on"
					}

					var expiresAt any
					switch billingType {
					case "one_time":
						expiresAt = nil
					case "monthly":
						expiresAt = time.Now().AddDate(0, 1, 0)
					case "yearly":
						expiresAt = time.Now().AddDate(1, 0, 0)
					default:
						log.Printf("Midtrans webhook: unsupported addon billing type %q", billingType)
						return "", http.StatusInternalServerError, "Add-on billing type is invalid"
					}

					_, err = tx.Exec(ctx, `
						INSERT INTO invitation_addon_entitlements (
							invitation_id,
							addon_id,
							order_item_id,
							status,
							expires_at
						)
						VALUES ($1, $2, $3, 'active', $4)
						ON CONFLICT (order_item_id) DO NOTHING
					`,
						invitationID,
						itemReferenceID,
						orderItemID,
						expiresAt,
					)

					if err != nil {
						log.Printf("Midtrans webhook: grant addon entitlement failed: %v", err)
						return "", http.StatusInternalServerError, "Could not grant add-on entitlement"
					}

				default:
					log.Printf("Midtrans webhook: unsupported order item type %q, orderID=%d", itemType, itemOrderID)
					return "", http.StatusInternalServerError, "Unsupported order item type"
				}
			}

			if itemCount == 0 {
				log.Printf("Midtrans webhook: order has no items, orderID=%d", orderID)
				return "", http.StatusInternalServerError, "Order has no items"
			}

			_, err = tx.Exec(ctx, `
				UPDATE invoices
				SET status = 'paid',
					updated_at = CURRENT_TIMESTAMP
				WHERE order_id = $1
				  AND status <> 'paid'
			`, orderID)

			if err != nil {
				log.Printf("Midtrans webhook: update invoice failed: %v", err)
				return "", http.StatusInternalServerError, "Could not update invoice status"
			}
		} else if finalStatus == "expired" || finalStatus == "cancelled" {
			targetInvStatus := "cancelled"
			if finalStatus == "expired" {
				targetInvStatus = "expired"
			}
			_, _ = tx.Exec(ctx, `
				UPDATE orders
				SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
				WHERE id = (SELECT order_id FROM payments WHERE id = $1)
				  AND status = 'pending'
			`, paymentID)
			_, _ = tx.Exec(ctx, `
				UPDATE invoices
				SET status = $2, updated_at = CURRENT_TIMESTAMP
				WHERE order_id = (SELECT order_id FROM payments WHERE id = $1)
				  AND status = 'unpaid'
			`, paymentID, targetInvStatus)
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("Midtrans webhook: commit payment update failed: %v", err)
			return "", http.StatusInternalServerError, "Could not commit payment update"
		}

		return finalStatus, 0, ""
}

func mapMidtransStatus(
	transactionStatus string,
	fraudStatus string,
) (string, bool) {
	switch transactionStatus {
	case "settlement":
		return "paid", true
	case "capture":
		if fraudStatus == "accept" {
			return "paid", true
		}
		if fraudStatus == "challenge" {
			return "processing", true
		}
		return "pending", true
	case "pending":
		return "pending", true
	case "deny":
		return "failed", true
	case "cancel":
		return "cancelled", true
	case "expire":
		return "expired", true
	case "refund":
		return "refunded", true
	case "partial_refund":
		return "partially_refunded", true
	default:
		return "", false
	}
}

// nextPaymentStatus mencegah notifikasi yang terlambat menurunkan status
// paid/refunded menjadi pending atau failed.
func nextPaymentStatus(currentStatus, incomingStatus string) string {
	currentStatus = strings.ToLower(strings.TrimSpace(currentStatus))

	if currentStatus == incomingStatus {
		return currentStatus
	}

	if currentStatus == "refunded" ||
		currentStatus == "partially_refunded" {
		return currentStatus
	}

	if incomingStatus == "refunded" ||
		incomingStatus == "partially_refunded" {
		return incomingStatus
	}

	if currentStatus == "paid" {
		return currentStatus
	}

	if incomingStatus == "paid" {
		return "paid"
	}

	if currentStatus == "failed" ||
		currentStatus == "expired" ||
		currentStatus == "cancelled" {
		// Status terminal tetap dipertahankan, kecuali ada konfirmasi paid.
		return currentStatus
	}

	return incomingStatus
}

// midtrans payment method
func mapMidtransPaymentMethod(paymentType string) string {
	switch strings.ToLower(strings.TrimSpace(paymentType)) {
	case "bank_transfer", "echannel", "permata", "bca_va", "bni_va", "bri_va", "cimb_va":
		return "virtual_account"

	case "gopay":
		return "gopay"

	case "shopeepay":
		return "shopeepay"

	case "dana":
		return "dana"

	case "ovo":
		return "ovo"

	case "danamon_online":
		return "e_wallet"

	case "qris":
		return "qris"

	case "credit_card":
		return "credit_card"

	default:
		return "other"
	}
}

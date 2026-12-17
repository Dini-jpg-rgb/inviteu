package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"backend-golang/internal/middleware"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func generateInvoiceNumber() (string, error) {
	randomBytes := make([]byte, 8)

	if _, err := rand.Read(randomBytes); err != nil {
		return "", err
	}

	return "INV-" + strings.ToUpper(hex.EncodeToString(randomBytes)), nil
}

type InvoiceHistoryItem struct {
	ID              int64      `json:"id"`
	OrderID         int64      `json:"order_id"`
	OrderNumber     string     `json:"order_number"`
	InvoiceNumber   string     `json:"invoice_number"`
	IssuedAt        time.Time  `json:"issued_at"`
	DueAt           *time.Time `json:"due_at"`
	Total           string     `json:"total"`
	Status          string     `json:"status"`
	ItemType        string     `json:"item_type,omitempty"`
	ItemName        string     `json:"item_name,omitempty"`
	ItemReferenceID *int64     `json:"item_reference_id,omitempty"`
	InvitationID    *int64     `json:"invitation_id,omitempty"`
	InvitationQuota *int       `json:"invitation_quota,omitempty"`
	PaymentMethod   *string    `json:"payment_method,omitempty"`
	PaidAt          *time.Time `json:"paid_at,omitempty"`
	CheckoutURL     *string    `json:"checkout_url,omitempty"`
	SnapToken       *string    `json:"snap_token,omitempty"`
}

func GetInvoices(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, ok := c.Get(middleware.UserIDKey)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Unauthorized",
			})
			return
		}

		partnerID, ok := userID.(int64)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Invalid user identity",
			})
			return
		}

		ctx := c.Request.Context()

		rows, err := pool.Query(ctx, `
            SELECT
                i.id,
                i.order_id,
                o.order_number,
                i.invoice_number,
                i.issued_at,
                i.due_at,
                i.total::text,
                i.status,
                COALESCE(oi.item_type, ''),
                COALESCE(oi.item_name, ''),
                oi.item_reference_id,
                oi.invitation_id,
                oi.invitation_quota_snapshot,
                p.payment_method,
                p.paid_at,
                p.checkout_url,
                NULLIF(COALESCE(p.provider_response->>'token', ''), '')
            FROM invoices i
            JOIN orders o ON o.id = i.order_id
            LEFT JOIN LATERAL (
                SELECT item_type, item_name, item_reference_id, invitation_id, invitation_quota_snapshot
                FROM order_items
                WHERE order_id = o.id
                ORDER BY id ASC
                LIMIT 1
            ) oi ON TRUE
            LEFT JOIN LATERAL (
                SELECT payment_method, paid_at, checkout_url, provider_response
                FROM payments
                WHERE order_id = o.id
                ORDER BY id DESC
                LIMIT 1
            ) p ON TRUE
            WHERE o.user_id = $1
            ORDER BY i.issued_at DESC, i.id DESC
        `, partnerID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve invoices",
			})
			return
		}
		defer rows.Close()

		invoices := make([]InvoiceHistoryItem, 0)

		for rows.Next() {
			var invoice InvoiceHistoryItem
			var itemRefID sql.NullInt64
			var invitationID sql.NullInt64
			var invitationQuota sql.NullInt32
			var paymentMethod sql.NullString
			var paidAt sql.NullTime
			var checkoutURL sql.NullString
			var snapToken sql.NullString

			if err := rows.Scan(
				&invoice.ID,
				&invoice.OrderID,
				&invoice.OrderNumber,
				&invoice.InvoiceNumber,
				&invoice.IssuedAt,
				&invoice.DueAt,
				&invoice.Total,
				&invoice.Status,
				&invoice.ItemType,
				&invoice.ItemName,
				&itemRefID,
				&invitationID,
				&invitationQuota,
				&paymentMethod,
				&paidAt,
				&checkoutURL,
				&snapToken,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read invoice data",
				})
				return
			}

			if itemRefID.Valid {
				v := itemRefID.Int64
				invoice.ItemReferenceID = &v
			}
			if invitationID.Valid {
				v := invitationID.Int64
				invoice.InvitationID = &v
			}
			if invitationQuota.Valid {
				v := int(invitationQuota.Int32)
				invoice.InvitationQuota = &v
			}
			if paymentMethod.Valid {
				v := paymentMethod.String
				invoice.PaymentMethod = &v
			}
			if paidAt.Valid {
				v := paidAt.Time
				invoice.PaidAt = &v
			}
			if checkoutURL.Valid {
				v := checkoutURL.String
				invoice.CheckoutURL = &v
			}
			if snapToken.Valid {
				v := snapToken.String
				invoice.SnapToken = &v
			}

			invoices = append(invoices, invoice)
		}

		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not read invoice data",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"data":    invoices,
		})
	}
}

// CancelInvoice allows a partner to cancel an unpaid invoice and its pending order/payments.
func CancelInvoice(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDVal, ok := c.Get(middleware.UserIDKey)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"success": false, "message": "Unauthorized"})
			return
		}
		partnerID, ok := userIDVal.(int64)
		if !ok || partnerID <= 0 {
			c.JSON(http.StatusUnauthorized, gin.H{"success": false, "message": "Invalid user identity"})
			return
		}

		invoiceID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || invoiceID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid invoice ID"})
			return
		}

		ctx := c.Request.Context()
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not start transaction"})
			return
		}
		defer func() {
			_ = tx.Rollback(ctx)
		}()

		var orderID int64
		var currentStatus string
		err = tx.QueryRow(ctx, `
			SELECT i.order_id, i.status
			FROM invoices i
			JOIN orders o ON o.id = i.order_id
			WHERE i.id = $1 AND o.user_id = $2
			FOR UPDATE OF i, o
		`, invoiceID, partnerID).Scan(&orderID, &currentStatus)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Invoice not found"})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not retrieve invoice"})
			return
		}

		if currentStatus == "paid" {
			c.JSON(http.StatusConflict, gin.H{"success": false, "message": "Paid invoice cannot be cancelled"})
			return
		}
		if currentStatus == "cancelled" {
			c.JSON(http.StatusOK, gin.H{"success": true, "message": "Invoice is already cancelled"})
			return
		}

		if _, err := tx.Exec(ctx, `
			UPDATE invoices
			SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, invoiceID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not cancel invoice"})
			return
		}

		if _, err := tx.Exec(ctx, `
			UPDATE orders
			SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
			WHERE id = $1 AND status = 'pending'
		`, orderID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not cancel order"})
			return
		}

		if _, err := tx.Exec(ctx, `
			UPDATE payments
			SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
			WHERE order_id = $1 AND status IN ('pending', 'processing')
		`, orderID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not cancel payment"})
			return
		}

		if err := tx.Commit(ctx); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not finalize cancellation"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Invoice cancelled successfully",
		})
	}
}

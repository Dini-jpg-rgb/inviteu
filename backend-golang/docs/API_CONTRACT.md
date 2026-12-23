# InviteU — API Contract

**Status:** Draft — diperbarui untuk Modul Template dan Undangan  
**Base URL:** `/api/v1`  
**Backend:** Go, Gin, PostgreSQL

## 1. Tujuan

Dokumen ini menjadi acuan bersama bagi Developer A dan Developer B dalam membangun API InviteU agar format endpoint, response, autentikasi, otorisasi, dan penanganan error tetap konsisten.

Perubahan kontrak harus dikomunikasikan sebelum implementasi yang terdampak dilakukan.

## 2. Aturan Umum

- Semua endpoint API baru menggunakan prefix `/api/v1`.
- Request dan response menggunakan JSON kecuali endpoint upload file atau kebutuhan khusus lainnya.
- Nama properti JSON menggunakan `snake_case`.
- **Penanganan Input Tidak Valid**: Seluruh input pengguna yang tidak valid, format salah, atau melanggar batasan sintaksis dibalas dengan HTTP status code `400 Bad Request` (keputusan arsitektur tim backend; status code `422 Unprocessable Content` tidak digunakan pada modul ini).
- **Format Waktu dan Timestamp**: Kolom waktu pada database PostgreSQL menggunakan tipe `timestamp without time zone`. Library database (pgx v5) menetapkan zona UTC saat serialisasi sehingga JSON berakhiran `Z`, meskipun database lokal beroperasi pada zona Asia/Makassar (WITA). Hal ini dicatat sebagai catatan teknis yang diketahui (*known technical debt*) dan belum diseragamkan.
- **Format Tanggal dan Jam Acara**: Tanggal acara (`events.date`) wajib berformat `YYYY-MM-DD`, dan waktu acara (`start_time`, `end_time`) berformat `HH:mm` atau `HH:mm:ss`.
- **Format Harga (*Price*)**: Kolom harga pada template dikembalikan bertipe `string` di JSON (hasil konversi dari tipe SQL `NUMERIC` via `price::text`) untuk menghindari hilangnya presisi angka desimal pada representasi *floating point*.
- **Status Undangan**: Status undangan pada database dan JSON konsisten menggunakan huruf kecil (*lowercase*), yaitu `draft`, `published`, dan `expired`.
- Gunakan HTTP status code sesuai hasil operasi.
- Endpoint privat wajib memeriksa autentikasi.
- Hak akses wajib diperiksa di backend, bukan hanya di frontend.
- Query database harus menggunakan parameter, bukan menggabungkan input pengguna langsung ke SQL.
- Password, token rahasia, dan kredensial tidak boleh ditulis ke log.

## 3. Format Response

### 3.1 Response Sukses

Contoh response `200 OK`:

```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "name": "Example"
  }
}
```

`data` menyesuaikan hasil endpoint. Untuk endpoint daftar, `data` dapat berupa array atau objek pembungkus koleksi dan pagination.

### 3.2 Response Error

Contoh response validasi `400 Bad Request`:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "title": "title cannot be empty"
  }
}
```

Untuk error umum yang tidak berkaitan dengan validasi per field, properti `errors` dapat berupa penanda spesifik (misalnya `{"package": "quota_exhausted"}`) atau tidak disertakan jika pesan utama pada `message` sudah mencukupi.

### 3.3 HTTP Status Code

- `200 OK`: operasi berhasil.
- `201 Created`: resource berhasil dibuat.
- `204 No Content`: operasi berhasil tanpa response body.
- `400 Bad Request`: request tidak valid, parsing JSON gagal, parameter di luar batas, atau validasi input gagal.
- `401 Unauthorized`: pengguna belum terautentikasi atau token tidak valid.
- `403 Forbidden`: pengguna tidak memiliki izin/role yang sesuai, atau paket/kuota tidak mencukupi.
- `404 Not Found`: resource tidak ditemukan atau bukan milik pengguna tersebut (perlindungan kepemilikan).
- `409 Conflict`: konflik status resource (misalnya mengedit undangan non-draft, duplikasi slug, atau duplikasi favorit).
- `429 Too Many Requests`: batas request terlampaui.
- `500 Internal Server Error`: kesalahan internal server atau database yang tidak terduga.

Semua error harus menggunakan format JSON yang konsisten, kecuali endpoint yang memang memiliki kebutuhan khusus.

## 4. Autentikasi dan Otorisasi

Role utama InviteU:

- `partner`: mengelola akun partner, paket yang dimiliki, pesanan, dan undangan miliknya.
- `designer`: mengelola template, tugas desain, dan revisi yang ditugaskan kepadanya.
- `admin`: mengakses fungsi administrasi sesuai kewenangannya.

Endpoint publik tidak memerlukan autentikasi. Endpoint privat wajib memeriksa identitas pengguna dan kepemilikan resource:
- Header autentikasi: `Authorization: Bearer <jwt_token>`.
- Pemeriksaan kepemilikan data: resource milik pengguna lain dibalas `404 Not Found` (bukan `403 Forbidden`) untuk mencegah *user enumeration*.

---

## 5. Spesifikasi Endpoint

### 5.1 Autentikasi dan Profil — Developer A

| Method | Endpoint                       | Akses                           |
| ------ | ------------------------------ | ------------------------------- |
| POST   | `/api/v1/auth/register`        | Publik                          |
| POST   | `/api/v1/auth/login`           | Publik                          |
| POST   | `/api/v1/auth/logout`          | Pengguna terautentikasi         |
| POST   | `/api/v1/auth/forgot-password` | Publik                          |
| POST   | `/api/v1/auth/reset-password`  | Publik dengan token reset valid |
| GET    | `/api/v1/users/me`             | Pengguna terautentikasi         |
| PATCH  | `/api/v1/users/me`             | Pengguna terautentikasi         |

Login Google akan memiliki kontrak tersendiri setelah alur OAuth disepakati.

### 5.2 Paket dan Transaksi — Developer A

| Method | Endpoint                    | Akses                                    |
| ------ | --------------------------- | ---------------------------------------- |
| GET    | `/api/v1/packages`          | Publik                                   |
| GET    | `/api/v1/packages/:id`      | Publik                                   |
| GET    | `/api/v1/users/me/packages` | Partner                                  |
| POST   | `/api/v1/orders`            | Partner                                  |
| GET    | `/api/v1/orders`            | Partner                                  |
| GET    | `/api/v1/orders/:id`        | Pemilik order atau admin sesuai izin     |
| GET    | `/api/v1/invoices/:id`      | Pemilik invoice atau admin sesuai izin   |
| POST   | `/api/v1/payments`          | Partner dengan order yang valid          |
| GET    | `/api/v1/payments/:id`      | Pemilik transaksi atau admin sesuai izin |

Pembayaran harus memvalidasi harga dan status order di backend. Status pembayaran hanya boleh dikonfirmasi melalui mekanisme yang tepercaya, seperti verifikasi callback atau webhook payment gateway.

---

### 5.3 Katalog Template dan Favorit — Developer B

Ringkasan endpoint template dan favorit:

| Method | Endpoint                                  | Akses                   | Keterangan |
| ------ | ----------------------------------------- | ----------------------- | ---------- |
| GET    | `/api/v1/templates/categories`            | Publik                  | Daftar kategori template |
| GET    | `/api/v1/templates`                       | Publik                  | Katalog template dengan pencarian, filter, dan pagination |
| GET    | `/api/v1/templates/:id`                   | Publik                  | Detail lengkap template berstatus publish |
| GET    | `/api/v1/users/me/favorites`              | Pengguna terautentikasi | Daftar template favorit milik pengguna |
| POST   | `/api/v1/users/me/favorites`              | Pengguna terautentikasi | Menambahkan template ke favorit |
| DELETE | `/api/v1/users/me/favorites/:template_id` | Pengguna terautentikasi | Menghapus template dari favorit |

#### 5.3.1 GET /api/v1/templates/categories
- **Akses**: Publik.
- **Query Parameter**: Tidak ada.
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Template categories retrieved successfully",
  "data": {
    "categories": [
      {
        "id": 1,
        "name": "Wedding",
        "slug": "wedding",
        "description": "Template untuk pernikahan"
      }
    ]
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Kategori berhasil diambil (bisa berupa array kosong jika belum ada data). |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Diurutkan berdasarkan `name ASC, id ASC`.

#### 5.3.2 GET /api/v1/templates
- **Akses**: Publik.
- **Query Parameters**:
  - `page` (integer, opsional, default `1`): Nomor halaman. Wajib `>= 1`. Nilai `< 1` atau bukan angka menghasilkan `400 Bad Request`.
  - `limit` (integer, opsional, default `12`): Jumlah item per halaman. Wajib `>= 1`. Nilai `< 1` menghasilkan `400 Bad Request`. Nilai `> 50` otomatis dipotong (*capped*) menjadi `50`.
  - `category` (string, opsional): Filter berdasarkan slug kategori (`tc.slug`).
  - `q` (string, opsional): Pencarian nama template (`t.name ILIKE %q%`). Maksimum 100 karakter. Karakter `%`, `_`, dan `\` di-escape secara aman. Lebih dari 100 karakter menghasilkan `400 Bad Request`.
  - `min_price` (number, opsional): Batas harga minimum. Wajib angka non-negatif dan berhingga. Nilai negatif, NaN, atau Inf menghasilkan `400 Bad Request`.
  - `max_price` (number, opsional): Batas harga maksimum. Wajib angka non-negatif dan berhingga. Jika `min_price > max_price`, menghasilkan `400 Bad Request`.
  - `style` (string, opsional): Filter gaya template (pencocokan *case-insensitive*). Maksimum 100 karakter.
  - `color` (string, opsional): Filter warna utama template (*case-insensitive*). Maksimum 100 karakter.
  - `sort` (string, opsional, default `newest`): Pengurutan data. Whitelist yang diterima:
    - `newest`: `t.created_at DESC, t.id DESC`
    - `price_asc`: `t.price ASC, t.id ASC`
    - `price_desc`: `t.price DESC, t.id ASC`
    - `name_asc`: `t.name ASC, t.id ASC`
    Nilai di luar whitelist menghasilkan `400 Bad Request`.
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Templates retrieved successfully",
  "data": {
    "templates": [
      {
        "id": 15,
        "name": "Complete Modern Wedding",
        "slug": "complete-modern-wedding",
        "description": "Template modern dengan 3 section lengkap",
        "price": "150000.00",
        "style": "Modern Minimalist",
        "color": "Sage Green",
        "thumbnail_file_id": 42,
        "category": {
          "id": 1,
          "name": "Wedding",
          "slug": "wedding"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 1,
      "total_pages": 1
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Template berhasil diambil sesuai filter dan pagination. |
| `400 Bad Request` | Parameter tidak valid (`page < 1`, `limit < 1`, `q > 100`, harga negatif/NaN, `min_price > max_price`, `style/color > 100`, `sort` di luar whitelist). |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya menampilkan template dengan status `"publish"` (`t.status = 'publish'`).
  - Kolom `price` bertipe string dari PostgreSQL `NUMERIC` (`t.price::text`).
  - Limit di atas 50 otomatis dipotong menjadi 50 tanpa melempar error.

#### 5.3.3 GET /api/v1/templates/:id
- **Akses**: Publik.
- **Path Parameter**:
  - `id` (integer, wajib): ID template. Wajib integer positif `>= 1`. Nilai `< 1` menghasilkan `400 Bad Request`.
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Template retrieved successfully",
  "data": {
    "template": {
      "id": 15,
      "name": "Complete Modern Wedding",
      "slug": "complete-modern-wedding",
      "description": "Template lengkap dengan section cover dan jadwal",
      "price": "150000.00",
      "style": "Modern Minimalist",
      "color": "Sage Green",
      "thumbnail_file_id": 10,
      "category": {
        "id": 1,
        "name": "Wedding",
        "slug": "wedding"
      },
      "sections": [
        {
          "id": 6,
          "name": "Cover",
          "type": "cover",
          "sort_order": 10,
          "is_required": true,
          "is_editable": true,
          "settings": {
            "theme": "sage",
            "layout": "hero"
          },
          "fields": [
            {
              "id": 5,
              "field_key": "groom-name",
              "label": "Nama Mempelai Pria",
              "field_type": "text",
              "default_value": "Raka",
              "is_required": true,
              "is_editable": true,
              "sort_order": 10,
              "validation_rules": {
                "maxLength": 100
              }
            }
          ]
        }
      ],
      "assets": [
        {
          "id": 1,
          "asset_type": "background",
          "asset_key": "bg-hero",
          "storage_file_id": 101,
          "sort_order": 10
        }
      ]
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Detail template berhasil diambil. |
| `400 Bad Request` | `:id` bukan integer positif. |
| `404 Not Found` | Template tidak ditemukan atau status template bukan `"publish"`. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya menampilkan template yang berstatus `"publish"`.
  - Sections diurutkan berdasarkan `sort_order ASC, id ASC`.
  - Fields di dalam section diurutkan berdasarkan `s.sort_order ASC, s.id ASC, f.sort_order ASC, f.id ASC`.
  - Assets diurutkan berdasarkan `sort_order ASC, id ASC`.

#### 5.3.4 GET /api/v1/users/me/favorites
- **Akses**: Pengguna terautentikasi (semua role: `partner`, `designer`, `admin`).
- **Query Parameters**:
  - `page` (integer, opsional, default `1`): Wajib `>= 1`.
  - `limit` (integer, opsional, default `12`): Wajib `>= 1`, maks `50` (dipotong jika lebih).
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Template favorites retrieved successfully",
  "data": {
    "templates": [
      {
        "id": 15,
        "name": "Complete Modern Wedding",
        "slug": "complete-modern-wedding",
        "description": "Template modern",
        "price": "150000.00",
        "style": "Modern Minimalist",
        "color": "Sage Green",
        "thumbnail_file_id": 10,
        "category": {
          "id": 1,
          "name": "Wedding",
          "slug": "wedding"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 1,
      "total_pages": 1
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Daftar favorit berhasil diambil. |
| `400 Bad Request` | Parameter `page` atau `limit` tidak valid. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya menampilkan template favorit yang saat ini masih berstatus `"publish"`.
  - Diurutkan berdasarkan waktu penambahan favorit terbaru (`favorite.created_at DESC, favorite.id DESC`).

#### 5.3.5 POST /api/v1/users/me/favorites
- **Akses**: Pengguna terautentikasi (semua role).
- **Request Body**:
```json
{
  "template_id": 15
}
```
- **Validasi**: `template_id` wajib berupa integer positif `>= 1`.
- **Respons Sukses `201 Created`**:
```json
{
  "success": true,
  "message": "Template added to favorites",
  "data": {
    "favorite": {
      "template_id": 15
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `201 Created` | Template berhasil ditambahkan ke daftar favorit pengguna. |
| `400 Bad Request` | Body JSON tidak valid atau `template_id` bukan integer positif. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `404 Not Found` | Template tidak ditemukan atau status template bukan `"publish"`. |
| `409 Conflict` | Template tersebut sudah ada di daftar favorit pengguna. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |

#### 5.3.6 DELETE /api/v1/users/me/favorites/:template_id
- **Akses**: Pengguna terautentikasi (semua role).
- **Path Parameter**:
  - `template_id` (integer, wajib): ID template yang dihapus dari favorit (wajib `>= 1`).
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Favorite removed successfully"
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Template favorit berhasil dihapus. |
| `400 Bad Request` | `:template_id` bukan integer positif. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `404 Not Found` | Data favorit tidak ditemukan (belum difavoritkan atau milik user lain). |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |

---

### 5.4 Undangan dan Builder — Developer B

Ringkasan endpoint undangan dan builder:

| Method | Endpoint                            | Akses   | Keterangan | Status Implementasi |
| ------ | ----------------------------------- | ------- | ---------- | ------------------- |
| POST   | `/api/v1/invitations`               | Partner | Membuat undangan baru (draft) beserta event awal | Diimplementasikan |
| GET    | `/api/v1/invitations`               | Partner | Melihat daftar undangan milik partner | Diimplementasikan |
| GET    | `/api/v1/invitations/:id`           | Partner | Melihat detail undangan dan event miliknya | Diimplementasikan |
| PATCH  | `/api/v1/invitations/:id`           | Partner | Memperbarui judul, slug, dan data event (draft) | Diimplementasikan |
| GET    | `/api/v1/invitations/:id/content`   | Partner | Membaca struktur section, field, dan nilai konten | Diimplementasikan |
| PATCH  | `/api/v1/invitations/:id/content`   | Partner | Menyimpan/memperbarui isi field konten (draft) | Diimplementasikan |
| GET    | `/api/v1/invitations/:id/versions`  | Partner | Riwayat versi undangan | *Belum diimplementasikan* |
| POST   | `/api/v1/invitations/:id/publish`   | Partner | Publikasi undangan dan pemotongan kuota | Diimplementasikan |
| POST   | `/api/v1/invitations/:id/media`     | Partner | Mengunggah media undangan (JPEG, PNG, MP3) ke Google Drive partner | Diimplementasikan |
| GET    | `/api/v1/invitations/:id/media`     | Partner | Melihat daftar media pada working version undangan | Diimplementasikan |
| DELETE | `/api/v1/invitations/:id/media/:media_id` | Partner | Menghapus media dari versi draft undangan (dan best-effort hapus di Google Drive) | Diimplementasikan |
| GET    | `/api/v1/invitations/:id/media/:media_id/content` | Partner | Streaming konten biner media pada working version undangan (owner preview) | Diimplementasikan |
| GET    | `/api/v1/public/invitations/:slug/media/:media_id` | Publik | Streaming konten biner media pada versi published undangan untuk tamu | Diimplementasikan |

#### 5.4.1 POST /api/v1/invitations
- **Akses**: Partner terautentikasi (`RequireRole("partner")`).
- **Request Body**:
```json
{
  "title": "The Wedding of Raka & Alya",
  "template_id": 15,
  "slug": "raka-dan-alya",
  "event": {
    "name": "Resepsi Pernikahan",
    "date": "2026-12-25",
    "start_time": "10:00",
    "end_time": "14:00",
    "location": "Grand Ballroom Hotel Indonesia",
    "address": "Jl. M.H. Thamrin No. 1, Jakarta",
    "maps_url": "https://maps.google.com/...",
    "description": "Dress code: Formal pastel"
  }
}
```
- **Validasi Input**:
  - `title` (string, wajib): Maksimum 255 karakter, tidak boleh kosong/hanya spasi.
  - `template_id` (integer, wajib): Wajib integer positif (`> 0`), template harus berstatus `"publish"`.
  - `slug` (string, opsional): Karakter huruf kecil, angka, dan tanda hubung tunggal (regex `^[a-z0-9]+(?:-[a-z0-9]+)*$`), maksimum 255 karakter. Jika tidak disertakan, slug otomatis dibuat dari judul dengan sufiks 4 karakter heksadesimal acak (maksimal 3 kali percobaan penanganan bentrok).
  - `event` (object, wajib):
    - `name` (string, opsional): Jika kosong/tidak diisi, otomatis bernilai sama dengan `title`, maksimum 255 karakter.
    - `date` (string, wajib): Format wajib `YYYY-MM-DD`.
    - `start_time` (string, opsional): Format `HH:MM` atau `HH:MM:SS`.
    - `end_time` (string, opsional): Format `HH:MM` atau `HH:MM:SS`. Jika keduanya ada, `end_time` wajib `>= start_time`.
    - `location` (string, opsional): Maksimum 255 karakter.
    - `address`, `maps_url`, `description` (string, opsional).
- **Respons Sukses `201 Created`**:
```json
{
  "success": true,
  "message": "Invitation created successfully",
  "data": {
    "invitation": {
      "id": 1,
      "title": "The Wedding of Raka & Alya",
      "slug": "raka-dan-alya",
      "status": "draft",
      "template": {
        "id": 15,
        "name": "Complete Modern Wedding"
      },
      "event": {
        "id": 1,
        "name": "Resepsi Pernikahan",
        "date": "2026-12-25",
        "start_time": "10:00",
        "end_time": "14:00",
        "location": "Grand Ballroom Hotel Indonesia",
        "address": "Jl. M.H. Thamrin No. 1, Jakarta",
        "maps_url": "https://maps.google.com/...",
        "description": "Dress code: Formal pastel"
      },
      "created_at": "2026-11-02T11:00:00Z",
      "updated_at": "2026-11-02T11:00:00Z"
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `201 Created` | Undangan berhasil dibuat berstatus draft. |
| `400 Bad Request` | Body JSON salah, field wajib kosong, format tanggal/jam tidak valid, atau `end_time < start_time`. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role bukan `partner`, partner tidak memiliki paket aktif (`errors.package = "no_active_package"`), atau kuota paket habis (`errors.package = "quota_exhausted"`). |
| `404 Not Found` | Template tidak ditemukan atau statusnya bukan `"publish"`. |
| `409 Conflict` | Slug custom sudah digunakan oleh undangan lain (`errors.slug = "slug_already_taken"`), atau pembuatan slug otomatis gagal setelah 3 kali retry. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Undangan baru selalu diinisialisasi dengan status `'draft'`.
  - Otomatis membuat baris `invitation_versions` versi 1 berstatus `'draft'`.
  - **Aturan Kuota**: Kuota undangan (`invitation_used`) **TIDAK berkurang** saat membuat draft. Kuota hanya berkurang pada tahap publikasi (Fitur 4.1).

#### 5.4.2 GET /api/v1/invitations
- **Akses**: Partner terautentikasi (`RequireRole("partner")`).
- **Query Parameters**:
  - `page` (integer, opsional, default `1`): Wajib `>= 1`.
  - `limit` (integer, opsional, default `12`): Wajib `>= 1`, maks `50` (dipotong jika lebih).
  - `status` (string, opsional): Filter status undangan. Nilai yang didukung: `all`, `draft`, `published`, `expired`. Nilai di luar itu menghasilkan `400 Bad Request`.
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Invitations retrieved successfully",
  "data": {
    "invitations": [
      {
        "id": 1,
        "title": "The Wedding of Raka & Alya",
        "slug": "raka-dan-alya",
        "status": "draft",
        "created_at": "2026-11-02T11:00:00Z",
        "updated_at": "2026-11-02T11:00:00Z",
        "template": {
          "id": 15,
          "name": "Complete Modern Wedding"
        },
        "event": {
          "id": 1,
          "name": "Resepsi Pernikahan",
          "date": "2026-12-25",
          "start_time": "10:00",
          "end_time": "14:00",
          "location": "Grand Ballroom Hotel Indonesia"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 1,
      "total_pages": 1
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Daftar undangan milik partner berhasil diambil. |
| `400 Bad Request` | Parameter `page`, `limit`, atau `status` tidak valid. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role pengguna bukan `partner`. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya menampilkan undangan milik partner yang bersangkutan (`WHERE user_id = $1`).
  - Diurutkan berdasarkan `created_at DESC, id DESC`.

#### 5.4.3 GET /api/v1/invitations/:id
- **Akses**: Partner terautentikasi (`RequireRole("partner")`).
- **Path Parameter**:
  - `id` (integer, wajib): ID undangan (wajib `>= 1`).
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Invitation retrieved successfully",
  "data": {
    "invitation": {
      "id": 1,
      "title": "The Wedding of Raka & Alya",
      "slug": "raka-dan-alya",
      "status": "draft",
      "published_version_id": null,
      "published_at": null,
      "expired_at": null,
      "template": {
        "id": 15,
        "name": "Complete Modern Wedding",
        "slug": "complete-modern-wedding"
      },
      "event": {
        "id": 1,
        "name": "Resepsi Pernikahan",
        "description": "Dress code: Formal pastel",
        "date": "2026-12-25",
        "start_time": "10:00",
        "end_time": "14:00",
        "location": "Grand Ballroom Hotel Indonesia",
        "address": "Jl. M.H. Thamrin No. 1, Jakarta",
        "maps_url": "https://maps.google.com/..."
      },
      "created_at": "2026-11-02T11:00:00Z",
      "updated_at": "2026-11-02T11:00:00Z"
    }
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Detail undangan berhasil diambil. |
| `400 Bad Request` | `:id` bukan integer positif. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role pengguna bukan `partner`. |
| `404 Not Found` | Undangan tidak ditemukan atau milik partner lain. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Undangan milik partner lain dibalas `404 Not Found` (bukan 403) sesuai aturan keamanan kepemilikan resource.

#### 5.4.4 PATCH /api/v1/invitations/:id
- **Akses**: Partner pemilik undangan (`RequireRole("partner")`).
- **Path Parameter**:
  - `id` (integer, wajib): ID undangan (wajib `>= 1`).
- **Request Body** (minimal 1 field diisi):
```json
{
  "title": "The Wedding of Raka & Alya - Resepsi",
  "slug": "raka-dan-alya-resepsi",
  "event": {
    "name": "Resepsi Mewah",
    "date": "2026-12-26",
    "start_time": "11:00",
    "end_time": "15:00",
    "location": "The Ritz-Carlton",
    "address": "Mega Kuningan, Jakarta",
    "maps_url": "https://maps.google.com/test",
    "description": "Dress code: Black Tie"
  }
}
```
- **Validasi Input**:
  - Body tidak boleh kosong (`{}` atau `{"event":{}}` tanpa properti menghasilkan `400 Bad Request`).
  - `template_id`: tidak dapat diubah setelah undangan dibuat. Jika dikirim berbeda dari template saat ini, menghasilkan `400 Bad Request` (`errors.template_id = "template_id cannot be changed"`).
  - `title`: opsional, string tidak kosong, maksimum 255 karakter.
  - `slug`: opsional, regex `^[a-z0-9]+(?:-[a-z0-9]+)*$`, maksimum 255 karakter.
  - `event.name`: opsional, string tidak kosong, maksimum 255 karakter.
  - `event.date`: opsional, format `YYYY-MM-DD`.
  - `event.start_time` / `event.end_time`: opsional, format `HH:MM` atau `HH:MM:SS`, `end_time` wajib `>= start_time`.
  - `event.location`: opsional, maksimum 255 karakter.
- **Respons Sukses `200 OK`**: Mengembalikan objek undangan lengkap yang telah diperbarui (format sama seperti `GET /invitations/:id`).
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Undangan dan event berhasil diperbarui. |
| `400 Bad Request` | Body kosong, `template_id` diubah, format tanggal/jam tidak valid, atau `end_time < start_time`. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role pengguna bukan `partner`. |
| `404 Not Found` | Undangan tidak ditemukan atau milik partner lain. |
| `409 Conflict` | Undangan bukan berstatus `'draft'` (`errors.status = "invitation_is_not_draft"`), atau slug baru sudah digunakan oleh undangan lain (`errors.slug = "slug_already_taken"`). |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya dapat dijalankan pada undangan berstatus `'draft'`. Undangan non-draft dibalas `409 Conflict`.
  - Data event diperbarui secara atomik melalui join tabel relasi `invitation_events`.
  - Kolom `updated_at` pada tabel `invitations` dan `events` ikut diperbarui ke waktu transaksi.

#### 5.4.5 GET /api/v1/invitations/:id/content
- **Akses**: Partner pemilik undangan (`RequireRole("partner")`).
- **Path Parameter**:
  - `id` (integer, wajib): ID undangan (wajib `>= 1`).
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Invitation content retrieved successfully",
  "data": {
    "invitation_id": 1,
    "version": {
      "id": 1,
      "version_number": 1,
      "status": "draft"
    },
    "template_id": 15,
    "sections": [
      {
        "id": 6,
        "name": "Cover",
        "type": "cover",
        "sort_order": 10,
        "is_required": true,
        "is_editable": true,
        "settings": {
          "theme": "sage",
          "layout": "hero"
        },
        "fields": [
          {
            "id": 5,
            "field_key": "groom-name",
            "label": "Nama Mempelai Pria",
            "field_type": "text",
            "default_value": "Raka",
            "value": "Raka Pratama",
            "is_required": true,
            "is_editable": true,
            "sort_order": 10,
            "validation_rules": {
              "maxLength": 100
            }
          }
        ]
      }
    ]
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Konten undangan berhasil diambil. |
| `400 Bad Request` | `:id` bukan integer positif. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role pengguna bukan `partner`. |
| `404 Not Found` | Undangan tidak ditemukan atau milik partner lain. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Berlaku untuk undangan milik sendiri pada **semua status** (`draft`, `published`, `expired`).
  - Mengembalikan versi kerja: versi `'draft'` jika ada, atau versi published (`published_version_id`) jika tidak ada draft aktif.
  - Nilai field (`value`) digabungkan secara otomatis: jika belum ada nilai yang disimpan di `invitation_contents`, field `value` otomatis mengembalikan `default_value` dari `template_fields` (`COALESCE(ic.value, f.default_value)`).
  - Sections dan fields diurutkan berdasarkan `sort_order ASC, id ASC`.

#### 5.4.6 PATCH /api/v1/invitations/:id/content
- **Akses**: Partner pemilik undangan (`RequireRole("partner")`).
- **Path Parameter**:
  - `id` (integer, wajib): ID undangan (wajib `>= 1`).
- **Request Body**:
```json
{
  "fields": [
    {
      "field_id": 5,
      "value": "Raka Pratama"
    },
    {
      "field_id": 6,
      "value": "2026-11-20"
    },
    {
      "field_id": 7,
      "value": ""
    }
  ]
}
```
- **Validasi Input**:
  - `fields` (array, wajib): Berisi minimal 1 field dan maksimal 200 field. Kurang dari 1 atau lebih dari 200 menghasilkan `400 Bad Request`.
  - Duplikasi `field_id` dalam satu request dilarang (menghasilkan `400 Bad Request`).
  - Validasi field dieksekusi dalam **satu query** (`tf.id = ANY($1) AND ts.template_id = template_undangan`): field yang bukan milik template undangan tersebut ditolak dengan `400 Bad Request`.
  - Field atau section dengan `is_editable = false` tidak dapat diubah (dibalas `400 Bad Request`).
  - Batas panjang nilai: maksimal 5000 karakter (rune) untuk seluruh field.
  - **Nilai Kosong**: Nilai `null` atau `""` menghapus baris dari tabel `invitation_contents` sehingga saat dibaca kembali via GET otomatis menampilkan `default_value` template. Tidak ada validasi format untuk nilai yang dikosongkan.
  - **Validasi Format**: Nilai yang tidak kosong divalidasi terhadap `validation_rules` (`maxLength`, format `YYYY-MM-DD`, format `HH:mm`) atau tipe field (`date`, `time`).
  - **Aturan `is_required`**: `is_required` **TIDAK** ditegakkan pada endpoint ini (draf diizinkan belum lengkap untuk mendukung *auto-save*). `is_required` baru ditegakkan saat publish (Fitur 4.1).
  - **All-or-Nothing / Transaksi Rollback**: Jika salah satu field dalam batch tidak valid, seluruh batch dibatalkan dan tidak ada perubahan yang disimpan ke database.
- **Respons Sukses `200 OK`**:
```json
{
  "success": true,
  "message": "Invitation content updated successfully",
  "data": {
    "updated_at": "2026-11-02T11:35:00Z",
    "fields_updated": 3
  }
}
```
- **Status Code**:
| Status Code | Penyebab |
|---|---|
| `200 OK` | Konten berhasil disimpan/diperbarui. |
| `400 Bad Request` | Body JSON tidak valid, `fields` kosong atau > 200, duplikasi `field_id`, field bukan milik template, field/section tidak editable, panjang > 5000 karakter, atau melanggar `validation_rules`. |
| `401 Unauthorized` | Pengguna belum login atau token tidak valid. |
| `403 Forbidden` | Role pengguna bukan `partner`. |
| `404 Not Found` | Undangan tidak ditemukan atau milik partner lain. |
| `409 Conflict` | Undangan bukan berstatus `'draft'` (`errors.status = "invitation_is_not_draft"`), atau tidak ditemukan versi draft. |
| `500 Internal Server Error` | Terjadi kesalahan database internal. |
- **Catatan Perilaku**:
  - Hanya operasi tulis pada undangan berstatus `'draft'` yang diizinkan (undangan non-draft dibalas `409 Conflict`).
  - Menggunakan locking transaksi `SELECT ... FOR UPDATE` pada tabel `invitations` dan `invitation_versions` untuk mencegah *race condition*.
  - Menggunakan query `INSERT ... ON CONFLICT (invitation_version_id, template_field_id) DO UPDATE` sehingga operasi bersifat idempoten.
  - Memperbarui kolom `updated_at` pada `invitations` dan `invitation_versions`.

---

#### 5.4.7 Catatan Perubahan terhadap Draft Kontrak Awal

Bagian ini mendokumentasikan penyesuaian antara rancangan awal kontrak dan implementasi riil pada modul undangan:
1. **Model Relasi Event Terintegrasi (1 Undangan = 1 Event)**: Sesuai PRD v3.0, satu undangan digital mengelola satu acara utama. Data event dikirim langsung pada body `POST /invitations` dan diperbarui melalui `PATCH /invitations/:id`. Endpoint terpisah `GET /invitations/:id/events` dan `POST /invitations/:id/events` pada draft awal **dihapus dari kontrak**.
2. **Metode Penyimpanan Konten (PATCH)**: Penyimpanan nilai konten template menggunakan `PATCH /api/v1/invitations/:id/content` (bukan `PUT`) untuk merefleksikan semantik *partial upsert* (memperbarui atau menghapus field yang dikirimkan tanpa mereset field lain yang sudah ada).
3. **Penanda Spesifik Error Kuota/Paket pada 403**: Ketika partner gagal membuat undangan karena ketiadaan paket aktif atau kuota habis, respons 403 menyertakan penanda terstruktur `errors: {"package": "no_active_package"}` atau `errors: {"package": "quota_exhausted"}`.
4. **Status Endpoint Belum Diimplementasikan**: Endpoint `GET /invitations/:id/versions` dan `POST /invitations/:id/publish` diberi tanda eksplisit *"Belum diimplementasikan"* karena implementasinya dijadwalkan pada potongan fitur berikutnya (Fitur 4.1).

---

## 6. Database dan Migration

- Migration dikelola dan ditinjau oleh koordinator backend.
- Migration yang sudah diterapkan tidak boleh diedit.
- Perubahan schema harus menggunakan migration baru yang bergerak maju.
- Setiap permintaan perubahan schema harus menjelaskan kebutuhan, tabel/kolom terdampak, relasi, dan dampaknya terhadap endpoint.
- Developer yang membutuhkan perubahan schema harus mengajukannya sebelum mengimplementasikan ketergantungan terhadap perubahan tersebut.

## 7. Git dan Pull Request

- `main`: versi stabil.
- `develop`: branch integrasi.
- `feature/<nama-fitur>`: branch untuk pekerjaan fitur.
- Jangan mengerjakan fitur langsung di `main` atau `develop`.
- Pull Request fitur diarahkan ke `develop`.
- Pull Request harus menjelaskan tujuan perubahan, cara pengujian, migration terkait, dan potensi dampak lintas modul.
- Perubahan kontrak API dan schema harus dikomunikasikan kepada developer yang terdampak.

## 8. Definition of Done

Sebuah fitur dianggap selesai apabila:

1. Memenuhi kebutuhan fitur yang disepakati.
2. Validasi input diterapkan.
3. Autentikasi, otorisasi, dan pemeriksaan kepemilikan resource sesuai kebutuhan.
4. Query database aman dan menggunakan parameter.
5. Error ditangani menggunakan format yang konsisten.
6. Pengujian yang relevan telah dijalankan.
7. Dokumentasi diperbarui jika kontrak berubah.
8. Tidak ada secret, password, atau data sensitif yang tidak semestinya terekspos.
9. Pull Request sudah ditinjau dan disetujui sebelum merge.

## 9. Status Persetujuan

Dokumen ini adalah draft acuan bersama. Developer A dan Developer B harus meninjau pembagian endpoint, format response, autentikasi, dan aturan integrasi sebelum kontrak dianggap final.

## 10. Modul RSVP

### 10.1. Submit Public RSVP

- **Method**: `POST`
- **Path**: `/api/v1/public/invitations/:slug/rsvp`
- **Autentikasi**: Publik (tanpa token autentikasi)
- **Ukuran Body**: Maksimum 64 KB (dibatasi via `http.MaxBytesReader`)

#### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `name` | string | Ya | Nama tamu, di-trim, 1–255 karakter |
| `attendance_status` | string | Ya | Status kehadiran: `"attending"` atau `"not_attending"` |
| `number_of_guests` | integer | Ya | Jika `attending`: wajib 1–10. Jika `not_attending`: wajib 0 |
| `message` | string | Tidak | Ucapan/pesan tamu, di-trim, maksimum 1000 karakter |

#### Response 201 Created

```json
{
  "success": true,
  "message": "RSVP submitted successfully",
  "data": {
    "attendance_status": "attending",
    "number_of_guests": 2,
    "message": "Selamat berbahagia!",
    "submitted_at": "2026-11-04T15:30:00Z"
  }
}
```

#### Response Error

- **400 Bad Request** (Validasi input / body gagal):
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": {
      "attendance_status": "attendance_status must be either 'attending' or 'not_attending'"
    }
  }
  ```
- **404 Not Found** (Slug tidak ditemukan, undangan berstatus draft, atau undangan expired):
  ```json
  {
    "success": false,
    "message": "Invitation not found"
  }
  ```

#### Catatan Keamanan & Arsitektur
- Validasi body dijalankan sebelum query database.
- Respons 404 seragam untuk slug tidak ditemukan, draft, atau expired (anti-enumerasi).
- Setiap pengiriman form membuat satu record tamu baru (`guests`) dengan `unique_token` acak (32 byte hex via `crypto/rand`) dan satu record `rsvps` dalam satu transaksi database atomik.
- Token tidak pernah dikembalikan ke client maupun dicatat ke log aplikasi.
- Backend menyimpan `name` dan `message` apa adanya tanpa HTML sanitization; escaping saat render adalah tanggung jawab frontend.
- Endpoint publik belum memiliki rate limiting dan rawan spam (setiap submit membuat baris tamu); koordinasi dibutuhkan dengan koordinator backend (Catur).

---

### 10.2. Get Invitation RSVPs (Dashboard Partner)

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/rsvps`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (`WHERE id = $1 AND user_id = $2`)

#### Query Parameters

| Parameter | Tipe | Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `page` | integer | `1` | Nomor halaman (minimal 1) |
| `limit` | integer | `12` | Jumlah per halaman (maksimum 50; nilai > 50 dipotong ke 50) |
| `status` | string | - | Filter kehadiran: `"attending"` atau `"not_attending"` |
| `search` | string | - | Pencarian nama tamu (case-insensitive ILIKE, maksimum 100 karakter) |

#### Response 200 OK

```json
{
  "success": true,
  "message": "RSVP list retrieved successfully",
  "data": {
    "summary": {
      "total_responses": 3,
      "attending_count": 2,
      "not_attending_count": 1,
      "total_guests": 5
    },
    "rsvps": [
      {
        "id": 142,
        "name": "Budi Santoso",
        "attendance_status": "attending",
        "number_of_guests": 2,
        "message": "Selamat berbahagia!",
        "submitted_at": "2026-11-04T15:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 3,
      "total_pages": 1
    }
  }
}
```

#### Response Error

- **400 Bad Request**: ID undangan tidak valid, filter `status` tidak valid, atau `search` > 100 karakter.
- **401 Unauthorized**: Tidak menyertakan token otentikasi atau token tidak valid.
- **403 Forbidden**: Pengguna terautentikasi tetapi memiliki role selain `partner`.
- **404 Not Found**: Undangan tidak ditemukan atau bukan milik partner yang sedang login.

#### Catatan Keamanan & Arsitektur
- `summary` dihitung atas seluruh RSVP undangan dan tidak terpengaruh oleh filter `status` maupun `search`.
- `total_guests` merupakan penjumlahan `SUM(number_of_guests)` khusus untuk tamu dengan status `"attending"`.
- Response tidak mengekspos `unique_token`, `phone`, `email`, `category`, atau `invitation_id`.

---

### 10.3. Delete Invitation RSVP

- **Method**: `DELETE`
- **Path**: `/api/v1/invitations/:id/rsvps/:rsvp_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (`WHERE i.id = $id AND i.user_id = $userID`)

#### Path Parameters

| Parameter | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | integer | ID undangan (wajib, integer positif) |
| `rsvp_id` | integer | ID RSVP yang akan dihapus (wajib, integer positif) |

#### Response 200 OK

```json
{
  "success": true,
  "message": "RSVP deleted successfully"
}
```

#### Response Error

- **401 Unauthorized**: Tidak menyertakan token otentikasi atau token tidak valid (middleware).
- **403 Forbidden**: Pengguna terautentikasi tetapi memiliki role selain `partner` (middleware).
- **400 Bad Request**: `:id` atau `:rsvp_id` tidak valid (bukan angka positif atau melebihi kapasitas int64).
  ```json
  {
    "success": false,
    "message": "Invalid RSVP ID",
    "errors": {
      "rsvp_id": "rsvp id must be a positive integer"
    }
  }
  ```
- **404 Not Found**: Undangan atau RSVP tidak ditemukan, atau bukan milik partner yang sedang login.
  ```json
  {
    "success": false,
    "message": "RSVP not found"
  }
  ```

#### Catatan Keamanan & Arsitektur
- Urutan evaluasi: middleware otentikasi (401) dan role (403) dijalankan terlebih dahulu, dilanjutkan dengan validasi parameter ID di handler (400), lalu verifikasi keberadaan serta kepemilikan di SQL (404).
- Menghapus RSVP dilakukan dengan menghapus baris tamu terkait (`guests`), sehingga baris `rsvps` ikut terhapus otomatis melalui `ON DELETE CASCADE` untuk mencegah baris tamu yatim (orphaned guest).
- Baris `guest_media` milik tamu ikut terhapus (`CASCADE`), sedangkan pesan pada `guestbook_messages` milik tamu tetap ada dengan kolom `guest_id` disetel `NULL` (`SET NULL`).
- Operasi ini bersifat permanen (*hard delete*) dan tidak dapat dibatalkan (*cannot be undone*).
- Berlaku untuk undangan dengan status apa pun (`draft`, `published`, `expired`) selama dimiliki oleh partner yang bersangkutan.
- Anti-enumerasi: Jika `:rsvp_id` tidak ditemukan, milik undangan lain, atau milik partner lain, backend memberikan respons seragam 404 tanpa membocorkan eksistensi data.

---

## 11. Public Invitation

### 11.1. Get Public Invitation Content

- **Method**: `GET`
- **Path**: `/api/v1/public/invitations/:slug`
- **Autentikasi**: Tidak ada (endpoint publik tanpa login)
- **Otorisasi**: Publik untuk undangan berstatus `'published'` dan belum kedaluwarsa (`expired_at IS NULL` atau di masa depan)

#### Path Parameters

| Parameter | Tipe | Keterangan |
| :--- | :--- | :--- |
| `slug` | string | Slug unik undangan yang telah dipublikasikan |

#### Response Headers

- **200 OK**: `Cache-Control: public, max-age=60`
- **404 Not Found**: `Cache-Control: no-store`

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation retrieved successfully",
  "data": {
    "invitation": {
      "title": "The Wedding of Romeo & Juliet",
      "slug": "romeo-juliet",
      "published_at": "2026-11-05T10:00:00Z"
    },
    "template": {
      "name": "Elegance Floral",
      "slug": "elegance-floral"
    },
    "event": {
      "name": "Akad & Resepsi",
      "date": "2026-12-31",
      "start_time": "10:00:00",
      "end_time": "14:00:00",
      "location": "Grand Ballroom Hotel Mulia",
      "address": "Jl. Asia Afrika, Senayan, Jakarta",
      "maps_url": "https://maps.google.com/?q=-6.215,106.798",
      "description": "Mohon hadir 15 menit sebelum acara dimulai."
    },
    "sections": [
      {
        "id": 1,
        "name": "Cover",
        "type": "cover",
        "sort_order": 10,
        "settings": {
          "theme": "light"
        },
        "fields": [
          {
            "id": 1,
            "field_key": "bride_name",
            "label": "Nama Mempelai Wanita",
            "field_type": "text",
            "value": "Juliet",
            "sort_order": 10
          }
        ]
      }
    ]
  }
}
```

#### Response Error (404 Seragam)

Semua skenario kegagalan menghasilkan status 404 dan body seragam berikut tanpa membocorkan eksistensi maupun status internal data:
- Slug tidak ditemukan
- Undangan masih berstatus `'draft'`
- Undangan telah kedaluwarsa (`expired_at <= CURRENT_TIMESTAMP`)
- Slug tidak valid (kosong atau melebihi 255 karakter)
- Anomali data internal (tidak ada event terasosiasi atau versi terbit tidak valid)

```json
{
  "success": false,
  "message": "Invitation not found"
}
```

#### Catatan Keamanan, Performa & Arsitektur
- **Nilai Efektif**: Nilai setiap field diambil dari konten versi yang dipublikasikan (`invitations.published_version_id`). Jika nilai konten kosong atau hanya whitespace, backend otomatis menggunakan fallback ke `template_fields.default_value`.
- **Informasi yang Dikecualikan**: Response secara ketat tidak mengekspos data internal partner (`user_id`, email, profile), data paket/kuota, ID internal (`invitation_id`, `version_id`, `content_id`), status draft, readiness, maupun `default_value` mentah dan `validation_rules`.
- **Caching**: Respons 200 dilengkapi header `Cache-Control: public, max-age=60` guna meredam lonjakan beban database saat undangan dibuka oleh banyak tamu secara simultan. Respons 404 menggunakan `Cache-Control: no-store`.
- **Escaping HTML & Keamanan XSS**: Nilai konten partner dikirimkan apa adanya dalam representasi string JSON UTF-8. Sanitasi XSS dan escaping HTML adalah tanggung jawab frontend saat me-render nilai ke Document Object Model (DOM).
- **Risiko Tanpa Rate Limiting**: Endpoint publik ini belum memiliki mekanisme rate limiting di tingkat backend Go. Risiko yang ada mencakup potensi web scraping massal atau automated denial-of-service (DoS). Diperlukan koordinasi lebih lanjut dengan Catur untuk penambahan middleware rate limiting (misalnya token bucket / Redis limiter) pada level API gateway atau reverse proxy.

---

## 12. Guestbook

Modul Guestbook memfasilitasi tamu untuk mengirimkan doa dan ucapan pada undangan pernikahan serta menyediakan antarmuka moderasi bagi partner pemilik undangan.

### 12.1. Submit Public Guestbook Message

- **Method**: `POST`
- **Path**: `/api/v1/public/invitations/:slug/guestbook`
- **Autentikasi**: Tidak ada (endpoint publik)
- **Body Limit**: Maksimal 64 KB (`http.MaxBytesReader`)

#### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `name` | string | Ya | Nama tamu (1 - 255 karakter rune, whitespace di-trim) |
| `message` | string | Ya | Isi ucapan/doa (1 - 1000 karakter rune, whitespace di-trim) |

Field lain dalam payload (termasuk status) diabaikan secara ketat.

#### Response 201 Created

```json
{
  "success": true,
  "message": "Guestbook message submitted successfully and is awaiting moderation",
  "data": {
    "status": "pending"
  }
}
```

#### Response Error

- **400 Bad Request**: Validasi gagal (nama/pesan kosong atau melebihi batas panjang, body rusak / >64KB).
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": {
      "name": "name is required",
      "message": "message must not exceed 1000 characters"
    }
  }
  ```
- **404 Not Found**: Undangan tidak ditemukan, masih berstatus `'draft'`, atau telah kedaluwarsa (`expired_at <= CURRENT_TIMESTAMP`). Header: `Cache-Control: no-store`.
  ```json
  {
    "success": false,
    "message": "Invitation not found"
  }
  ```

---

### 12.2. Get Public Guestbook Messages

- **Method**: `GET`
- **Path**: `/api/v1/public/invitations/:slug/guestbook`
- **Autentikasi**: Tidak ada (endpoint publik)
- **Otorisasi**: Hanya menampilkan pesan dengan status `'approved'` dari undangan berstatus `'published'` dan belum expired.

#### Query Parameters

| Parameter | Tipe | Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `page` | integer | `1` | Nomor halaman (minimal 1) |
| `limit` | integer | `12` | Jumlah item per halaman (maksimal 50, kelebihan otomatis dipotong ke 50) |

#### Response Headers

- **200 OK**: `Cache-Control: public, max-age=60`
- **404 Not Found**: `Cache-Control: no-store`

#### Response 200 OK

```json
{
  "success": true,
  "message": "Guestbook messages retrieved successfully",
  "data": {
    "messages": [
      {
        "guest_name": "Budi Santoso",
        "message": "Selamat menempuh hidup baru Romeo & Juliet!",
        "created_at": "2026-11-05T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

*Catatan*: Dilarang mengekspos ID pesan, `guest_id`, `invitation_id`, `moderated_by`, `moderated_at`, maupun `status`.

---

### 12.3. Get Partner Guestbook Messages

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/guestbook`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (`WHERE i.id = $id AND i.user_id = $userID`). Berlaku untuk semua status undangan (`draft`, `published`, `expired`).

#### Query Parameters

| Parameter | Tipe | Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `status` | string | - | Filter status opsional: `pending`, `approved`, `rejected`, `hidden`. Nilai lain ditolak 400. |
| `page` | integer | `1` | Nomor halaman (minimal 1) |
| `limit` | integer | `12` | Jumlah item per halaman (maksimal dipotong ke 50) |

#### Response 200 OK

```json
{
  "success": true,
  "message": "Guestbook messages retrieved successfully",
  "data": {
    "summary": {
      "total": 10,
      "pending": 5,
      "approved": 3,
      "rejected": 1,
      "hidden": 1
    },
    "messages": [
      {
        "id": 101,
        "guest_name": "Budi Santoso",
        "message": "Selamat menempuh hidup baru!",
        "status": "pending",
        "moderated_at": null,
        "created_at": "2026-11-05T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 10,
      "total_pages": 1
    }
  }
}
```

*Catatan*: `summary` dihitung atas seluruh pesan undangan tersebut dan tidak dipengaruhi oleh query parameter `status`.

---

### 12.4. Update Guestbook Message Status (Moderate)

- **Method**: `PATCH`
- **Path**: `/api/v1/invitations/:id/guestbook/:message_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan.

#### Request Body

```json
{
  "status": "approved"
}
```
*Nilai status yang sah*: `"pending"`, `"approved"`, `"rejected"`, `"hidden"`.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Guestbook message status updated successfully",
  "data": {
    "id": 101,
    "guest_name": "Budi Santoso",
    "message": "Selamat menempuh hidup baru!",
    "status": "approved",
    "moderated_at": "2026-11-05T11:00:00Z",
    "created_at": "2026-11-05T10:00:00Z"
  }
}
```

---

### 12.5. Delete Guestbook Message

- **Method**: `DELETE`
- **Path**: `/api/v1/invitations/:id/guestbook/:message_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Message deleted successfully"
}
```

---

### 12.6. Catatan Keamanan & Arsitektur Guestbook
- **Alur Moderasi**: Semua ucapan dari endpoint publik berstatus awal `'pending'`. Pesan berstatus `'pending'`, `'rejected'`, atau `'hidden'` terfilter secara mutlak di SQL sehingga tidak akan pernah tampil pada endpoint publik.
- **Opsi Asosiasi Tamu (Opsi B)**: Pesan publik disimpan langsung dengan `guest_name` dan `guest_id` disetel `NULL`. Hal ini memisahkan data ucapan tamu dari baris RSVP dan mencegah data sampah di tabel `guests`.
- **Urutan Evaluasi Partner**: Middleware otentikasi (401) dan role (403) dijalankan terlebih dahulu, kemudian validasi parameter ID (400 untuk ID tidak valid atau melebihi kapasitas int64), validasi body (400), dan verifikasi kepemilikan di SQL (404 seragam jika pesan atau undangan tidak ditemukan/bukan milik partner).
- **Hard Delete**: Penghapusan pesan guestbook oleh partner bersifat permanen (*hard delete*) dan idempoten (pemanggilan kedua mengembalikan 404).
- **Sanitasi HTML & Escaping**: Pesan disimpan apa adanya dalam representasi UTF-8. Sanitasi XSS menjadi tanggung jawab renderer frontend sebelum dimasukkan ke dalam DOM.
- **Risiko Tanpa Rate Limiting**: Tidak adanya rate limiter pada endpoint publik berisiko menimbulkan spam pengiriman ucapan. Default status `'pending'` berfungsi sebagai mitigasi awal agar spam tidak langsung tampil ke publik. Koordinasi lebih lanjut dengan Catur diperlukan untuk menerapkan IP rate limiting di API Gateway.

---

## 13. Invitation Gifts

Modul Invitation Gifts memfasilitasi partner pengelola undangan untuk menambahkan dan mengelola informasi hadiah digital (transfer bank, e-wallet, kado fisik, atau opsi lainnya) serta menyediakan endpoint publik terpisah bagi para tamu untuk melihat informasi hadiah yang aktif.

### 13.1. Get Partner Invitation Gifts

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/gifts`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (`WHERE i.id = $id AND i.user_id = $userID`). Berlaku untuk semua status undangan (`draft`, `published`, `expired`).
- **Urutan**: `sort_order ASC, id ASC`.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation gifts retrieved successfully",
  "data": [
    {
      "id": 1,
      "gift_type": "bank_transfer",
      "provider_name": "BCA",
      "account_name": "Romeo Montague",
      "account_number": "1234567890",
      "wallet_identifier": null,
      "instructions": null,
      "sort_order": 0,
      "is_active": true,
      "created_at": "2026-11-05T10:00:00Z",
      "updated_at": "2026-11-05T10:00:00Z"
    }
  ]
}
```

---

### 13.2. Create Partner Invitation Gift

- **Method**: `POST`
- **Path**: `/api/v1/invitations/:id/gifts`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan. Status undangan apa pun boleh ditambahkan hadiah (`draft`, `published`, `expired`).
- **Body Limit**: Maksimal 64 KB (`http.MaxBytesReader`). Field lain di luar spesifikasi diabaikan.

#### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `gift_type` | string | Ya | Whitelist: `bank_transfer`, `e_wallet`, `physical_gift`, `other` |
| `provider_name` | string | Bersyarat | Maks 150 rune. Wajib untuk `bank_transfer` dan `e_wallet` |
| `account_name` | string | Bersyarat | Maks 255 rune. Wajib untuk `bank_transfer` dan `e_wallet` |
| `account_number` | string | Bersyarat | Maks 255 rune. Format `^[0-9 \-+]+$` (min 1 digit). Wajib untuk `bank_transfer`. Alternatif wajib untuk `e_wallet` |
| `wallet_identifier` | string | Bersyarat | Maks 255 rune. Format `^[0-9 \-+]+$` (min 1 digit). Alternatif wajib untuk `e_wallet` bila `account_number` tidak diisi |
| `instructions` | string | Bersyarat | Maks 2000 rune. Wajib untuk `physical_gift` dan `other` |
| `sort_order` | integer | Tidak | Default `0`. Harus `>= 0` |
| `is_active` | boolean | Tidak | Default `true` |

*Catatan Sanitasi String*: Semua string dilakukan `TrimSpace`. String kosong setelah trim disimpan sebagai `NULL`.

#### Response 201 Created

```json
{
  "success": true,
  "message": "Invitation gift created successfully",
  "data": {
    "id": 1,
    "gift_type": "bank_transfer",
    "provider_name": "BCA",
    "account_name": "Romeo Montague",
    "account_number": "1234567890",
    "wallet_identifier": null,
    "instructions": null,
    "sort_order": 0,
    "is_active": true,
    "created_at": "2026-11-05T10:00:00Z",
    "updated_at": "2026-11-05T10:00:00Z"
  }
}
```

#### Response Error

- **400 Bad Request**: Validasi gagal (tipe tidak dikenal, format nomor tidak sah, field wajib kosong, teks terlalu panjang, body bukan JSON / > 64KB).
- **404 Not Found**: Undangan tidak ditemukan atau bukan milik partner (`"message": "Invitation not found"`).
- **409 Conflict**: Batas kuota 10 hadiah per undangan telah tercapai.
  ```json
  {
    "success": false,
    "message": "Maximum number of gifts reached",
    "errors": {
      "gifts": "gift_limit_reached"
    }
  }
  ```

---

### 13.3. Update Partner Invitation Gift (Partial Update)

- **Method**: `PATCH`
- **Path**: `/api/v1/invitations/:id/gifts/:gift_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan.
- **Body Limit**: Maksimal 64 KB. Body kosong atau tanpa field yang dapat diupdate mengembalikan `400 Bad Request`.
- **Merge Validation**: Data baru digabungkan (*merged*) dengan data yang ada di database di bawah kunci baris `FOR UPDATE`. Validasi kelengkapan aturan tipe dilakukan terhadap hasil akhir penggabungan (*merged state*).
- Menghapus field opsional: Kirimkan nilai `""` atau `null`.

#### Request Body (Contoh)

```json
{
  "account_name": "Romeo & Juliet",
  "is_active": false
}
```

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation gift updated successfully",
  "data": {
    "id": 1,
    "gift_type": "bank_transfer",
    "provider_name": "BCA",
    "account_name": "Romeo & Juliet",
    "account_number": "1234567890",
    "wallet_identifier": null,
    "instructions": null,
    "sort_order": 0,
    "is_active": false,
    "created_at": "2026-11-05T10:00:00Z",
    "updated_at": "2026-11-05T10:05:00Z"
  }
}
```

#### Response Error

- **400 Bad Request**: Validasi gagal atas data hasil merge (misal mengubah `gift_type` ke `bank_transfer` padahal `account_number` belum ada / di-null-kan).
- **404 Not Found**: Hadiah atau undangan tidak ditemukan / bukan milik partner (`"message": "Gift not found"`).

---

### 13.4. Delete Partner Invitation Gift

- **Method**: `DELETE`
- **Path**: `/api/v1/invitations/:id/gifts/:gift_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan.
- Bersifat permanen (*hard delete*). Pemanggilan kedua mengembalikan 404.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Gift deleted successfully"
}
```

---

### 13.5. Get Public Invitation Gifts

- **Method**: `GET`
- **Path**: `/api/v1/public/invitations/:slug/gifts`
- **Autentikasi**: Tidak ada (endpoint publik).
- **Otorisasi**: Hanya undangan berstatus `'published'` dan belum expired (`expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP`).
- **Filter**: Hanya baris aktif (`is_active = TRUE`), diurutkan `sort_order ASC, id ASC`.
- **Privasi**: Dilarang menampilkan `id`, `invitation_id`, `is_active`, `created_at`, `updated_at`, maupun identitas partner.

#### Response Headers

- **200 OK**: `Cache-Control: public, max-age=60`
- **404 Not Found**: `Cache-Control: no-store`

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation gifts retrieved successfully",
  "data": {
    "gifts": [
      {
        "gift_type": "bank_transfer",
        "provider_name": "BCA",
        "account_name": "Romeo Montague",
        "account_number": "1234567890",
        "wallet_identifier": null,
        "instructions": null,
        "sort_order": 0
      }
    ]
  }
}
```

*Catatan*: Bila undangan tidak memiliki hadiah aktif, response mengembalikan 200 OK dengan `"gifts": []`.

#### Response 404 Not Found

Untuk slug yang tidak valid, tidak ditemukan, berstatus `'draft'`, atau `'expired'`:

```json
{
  "success": false,
  "message": "Invitation not found"
}
```

---

### 13.6. Catatan Keamanan & Arsitektur Invitation Gifts

1. **Aturan Wajib per Tipe Hadiah**:
   - `bank_transfer`: Wajib `provider_name`, `account_name`, `account_number`.
   - `e_wallet`: Wajib `provider_name`, `account_name`, dan minimal salah satu dari `wallet_identifier` atau `account_number`.
   - `physical_gift`: Wajib `instructions`.
   - `other`: Wajib `instructions`.
2. **Format Nomor Ketat**:
   - `account_number` dan `wallet_identifier` divalidasi dengan regex `^[0-9 \-+]+$` dan harus mengandung minimal satu digit angka (karakter huruf atau simbol berbahaya ditolak).
3. **Batas Maksimal 10 Hadiah & Transaksi Konkuren**:
   - Batas maksimal 10 hadiah per undangan mencakup seluruh baris (baik aktif maupun nonaktif).
   - Validasi batas 10 dilakukan di dalam transaksi dengan `SELECT ... FROM invitations WHERE id = $1 AND user_id = $2 FOR UPDATE` untuk mengunci baris undangan, mencegah *race condition* penambahan hadiah konkuren melampaui 10. Jika sudah 10, mengembalikan HTTP 409 Conflict dengan error `{"gifts":"gift_limit_reached"}`.
4. **Fleksibilitas Status Undangan untuk Partner**:
   - Partner diizinkan membuat, mengubah, atau menghapus hadiah pada undangan berstatus apa pun (`draft`, `published`, `expired`).
5. **Respon Error Seragam (404 Uniform)**:
   - Endpoint partner mengembalikan pesan seragam `"Invitation not found"` atau `"Gift not found"` tanpa membocorkan eksistensi data milik partner lain.
   - Endpoint publik mengembalikan pesan seragam `"Invitation not found"` dengan header `Cache-Control: no-store` untuk slug yang tidak ada, draft, maupun expired.
6. **Perilaku Cache Publik**:
   - Endpoint publik menyertakan header `Cache-Control: public, max-age=60`. Perubahan nomor rekening atau status hadiah oleh partner dapat memerlukan waktu propagasi hingga 60 detik sebelum tampil di browser tamu/CDN edge cache.
7. **Penundaan Fitur QRIS & Gambar**:
   - QRIS dinamis maupun statis melalui upload gambar ditunda ke rilis berikutnya. Tidak ada relasi `storage_files`, endpoint upload, atau migrasi database baru pada fase ini.
8. **Sanitasi HTML & Escaping**:
   - Data teks (instruksi, nama pemilik rekening, dsb.) disimpan apa adanya dalam encoding UTF-8. Renderer frontend bertanggung jawab melakukan HTML-escaping untuk mencegah XSS.
9. **Kerahasiaan Data & Audit Log**:
   - Nomor rekening, nomor e-wallet, nama pemilik rekening, dan instruksi dilarang dicatat ke dalam log server backend (`log.Printf`).
10. **Risiko Scraping Tanpa Rate Limiting**:
    - Endpoint publik `GET /api/v1/public/invitations/:slug/gifts` belum dilengkapi rate limiter. Terdapat potensi scraping nomor rekening/e-wallet oleh bot. Rekomendasi mitigasi ke Catur adalah penerapan rate limiter di API Gateway / Cloudflare WAF.

---

## 14. Template Write (Management)

Modul Template Write memfasilitasi peran Designer dan Admin untuk membuat template baru, memperbarui metadata template, dan menghapus template berstatus draft.

### 14.1. Create Template

- **Method**: `POST`
- **Path**: `/api/v1/templates`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("designer", "admin")`)
- **Otorisasi**: Designer dan Admin.
- **Body Limit**: Maksimal 64 KB (`http.MaxBytesReader`).
- **Aturan Kepemilikan & Status**:
  - Kolom `status` selalu di-set `"draft"` di server (input status dari body diabaikan).
  - Kolom `designer_id` diambil dari identitas token terautentikasi pengguna (`userID` context). Jika Admin yang membuat, `designer_id` otomatis diisi dengan ID akun admin tersebut.

#### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `name` | string | Ya | Nama template (1 - 255 rune, whitespace di-trim, tidak boleh kosong) |
| `category_id` | integer | Ya | ID kategori template (harus ada di tabel `template_categories`) |
| `slug` | string | Tidak | Format `^[a-z0-9]+(?:-[a-z0-9]+)*$` (maks 255). Jika tidak diisi, otomatis dibuat dari `name` + sufiks hex acak |
| `description` | string | Tidak | Deskripsi template |
| `price` | number | Tidak | Harga template (default `0`, harus non-negatif finite number) |
| `style` / `theme` | string | Tidak | Gaya desain / tema template (maks 100 karakter; mendukung pilih tema eksisting atau ketik tema baru) |
| `color` | string | Tidak | Skema warna template (maks 100 karakter) |
| `tier` | integer | Tidak | Tier template (`1`, `2`, atau `3`; dapat diisi oleh Designer maupun Admin) |
| `thumbnail_file_id` | integer | Tidak | ID file penyimpanan thumbnail (jika diisi harus ada di `storage_files`) |

#### Response 201 Created

```json
{
  "success": true,
  "message": "Template created successfully",
  "data": {
    "id": 10,
    "category_id": 1,
    "designer_id": 2,
    "name": "Rustic Floral Wedding",
    "slug": "rustic-floral-wedding-a1b2c3",
    "description": "Tema elegan bernuansa bunga rustic",
    "thumbnail_file_id": 10,
    "price": "150000.00",
    "style": "Rustic",
    "color": "Terracotta",
    "status": "draft",
    "created_at": "2026-11-05T16:00:00Z",
    "updated_at": "2026-11-05T16:00:00Z"
  }
}
```

#### Response Error
- **400 Bad Request**: Validasi gagal (nama kosong / > 255 rune, category_id tidak valid atau tidak ditemukan di database, format slug salah, price negatif, style/color > 100 rune, `thumbnail_file_id` tidak ada di `storage_files`).
- **401 Unauthorized**: Token hilang atau tidak valid.
- **403 Forbidden**: Role bukan designer atau admin (misal: partner).
- **409 Conflict**: Custom slug sudah digunakan oleh template lain (`{"slug": "slug_already_taken"}`).

---

### 14.2. Update Template (Partial Update)

- **Method**: `PATCH`
- **Path**: `/api/v1/templates/:id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("designer", "admin")`)
- **Otorisasi**:
  - Designer: Hanya dapat memperbarui template miliknya sendiri.
  - Admin: Dapat memperbarui template milik desainer mana pun.
  - Template milik designer lain (jika diakses designer) menghasilkan 404 seragam.
- **Validasi Status**:
  - Hanya dapat memperbarui template yang berstatus `"draft"` atau `"revision"`.
  - Jika berstatus `"publish"` atau status lainnya, mengembalikan `409 Conflict`.
- **Aturan DTO & Null Handling**:
  - Field tidak dikirim = tidak berubah.
  - Nilai `null` pada field opsional (`description`, `style`, `color`, `thumbnail_file_id`) = mengosongkan field tersebut menjadi `NULL` di database.
  - Nilai `null` pada field wajib (`name`, `category_id`, `price`, `slug`) = ditolak dengan `400 Bad Request`.
  - Field `status`, `designer_id`, dan `id` diabaikan (tidak dapat diubah via PATCH).
  - Body kosong `{}` = ditolak dengan `400 Bad Request`.
  - Memperbarui kolom `updated_at = CURRENT_TIMESTAMP`.

#### Request Body (Contoh)

```json
{
  "name": "Rustic Floral Wedding v2",
  "price": 175000,
  "style": null
}
```

#### Response 200 OK

```json
{
  "success": true,
  "message": "Template updated successfully",
  "data": {
    "id": 10,
    "category_id": 1,
    "designer_id": 2,
    "name": "Rustic Floral Wedding v2",
    "slug": "rustic-floral-wedding-a1b2c3",
    "description": "Tema elegan bernuansa bunga rustic",
    "thumbnail_file_id": 10,
    "price": "175000.00",
    "style": null,
    "color": "Terracotta",
    "status": "draft",
    "created_at": "2026-11-05T16:00:00Z",
    "updated_at": "2026-11-05T16:25:00Z"
  }
}
```

#### Response Error
- **400 Bad Request**: ID tidak valid, body kosong, null pada field wajib, format salah, atau `thumbnail_file_id` tidak ada di `storage_files`.
- **401 Unauthorized**: Tanpa token.
- **403 Forbidden**: Role partner.
- **404 Not Found**: Template tidak ditemukan atau bukan milik designer.
- **409 Conflict**: Status bukan draft/revision (`"status": "template_status_not_editable"`), atau slug baru bertabrakan dengan template lain.

---

### 14.3. Delete Template

- **Method**: `DELETE`
- **Path**: `/api/v1/templates/:id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("designer", "admin")`)
- **Otorisasi**: Designer (hanya miliknya), Admin (siapa pun).
- **Aturan Hapus**:
  - Hanya template berstatus `"draft"` yang boleh dihapus. Status selain draft mengembalikan `409 Conflict`.
  - Template yang memiliki sections (`template_sections`) atau assets (`template_assets`) internal diizinkan dihapus secara atomik dan bersih via `ON DELETE CASCADE`.
  - Template yang dirujuk oleh tabel domain eksternal (`invitations`, `package_templates`, atau `invitation_favorites`) **DITOLAK** dengan `409 Conflict`.
  - Penghapusan kedua kali mengembalikan `404 Not Found`.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Template deleted successfully"
}
```

#### Response Error
- **400 Bad Request**: ID tidak valid.
- **401 Unauthorized**: Tanpa token.
- **403 Forbidden**: Role partner.
- **404 Not Found**: Template tidak ditemukan atau bukan milik designer.
- **409 Conflict**: Status bukan draft atau template sedang dirujuk oleh undangan/paket/favorit.

---

### 14.4. Import & Bongkar JSON Template WordPress (Elementor + UiChemy)

- **Method**: `POST`
- **Path**: `/api/v1/templates/:id/import-json`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("designer", "admin")`)
- **Otorisasi**:
  - `designer`: Hanya dapat mengimpor JSON ke template miliknya sendiri yang berstatus `"draft"` atau `"revision"`.
  - `admin`: Dapat mengimpor JSON ke template mana pun.
- **Content-Type**: Mendukung `multipart/form-data` (part file bernama `file`) **maupun** `application/json` (raw JSON body hasil export Elementor/UiChemy).
- **Batas Ukuran**: Maksimal 10 MB.
- **Perilaku Ekstraksi & Rendering (`rendered_html`)**:
  - Setiap widget `uichemy-composer` di dalam `content` dibongkar berurutan menjadi `template_sections` (`name`, `type`, `sort_order`, `settings`).
  - `page_custom_code_head`, `site_custom_code_head`, `page_custom_code_footer`, dan `raw_deps_page` dideduplikasi (disimpan pada section pertama `sort_order = 1`).
  - Field yang bisa diedit oleh Partner dibongkar ke `template_fields` baik dari properti `slot_*` (`slot_N`, `slot_N_image`, `slot_N_link`) maupun melalui fallback HTML parser pada `raw_html` (untuk section tanpa `slot_*` seperti Mempelai dan Countdown `data-target`).
  - Warna HEX utama pada variabel CSS `:root` diekstrak ke `extracted_colors` dan otomatis mengisi `templates.color` jika kolom tersebut masih kosong.
  - Saat template atau undangan dibaca melalui `GET /api/v1/templates/:id`, `GET /api/v1/invitations/:id/content`, `GET /api/v1/invitations/:id/preview`, maupun `GET /api/v1/public/invitations/:slug`, setiap section menyertakan `settings.rendered_html` yang sudah berisi nilai efektif terbaru milik Partner.

#### Response 200 OK

```json
{
  "success": true,
  "message": "Template JSON imported and unpacked successfully",
  "data": {
    "template_id": 10,
    "sections_count": 7,
    "fields_count": 43,
    "extracted_colors": ["#ffffff", "#222b4b", "#cfd0d3", "#353d53", "#bed0e6"],
    "color": "#ffffff,#222b4b,#cfd0d3,#353d53,#bed0e6",
    "sections": [
      {
        "id": 101,
        "name": "Felicia & Jonathan",
        "type": "hero",
        "sort_order": 1,
        "is_required": true,
        "is_editable": true,
        "settings": {
          "element_id": "7645e1dd",
          "widget_type": "uichemy-composer",
          "raw_html": "<section class=\"ucx-hero\">...</section>",
          "rendered_html": "<section class=\"ucx-hero\">...</section>",
          "raw_css": "...",
          "raw_js": "...",
          "page_custom_code_head": "...",
          "site_custom_code_head": "...",
          "page_custom_code_footer": "..."
        },
        "fields": [
          {
            "id": 501,
            "field_key": "slot_0",
            "label": "Felicia & Jonathan - THE WEDDING OF",
            "field_type": "text",
            "default_value": "THE WEDDING OF",
            "is_required": false,
            "is_editable": true,
            "sort_order": 1,
            "validation_rules": null
          }
        ]
      }
    ]
  }
}
```

---

### 14.5. Export JSON Template WordPress (Elementor + UiChemy)

- **Method**: `GET`
- **Path**: `/api/v1/templates/:id/export-json`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("designer", "admin")`)
- **Otorisasi**: Designer (hanya template miliknya) dan Admin.
- **Output**: Mengembalikan dokumen JSON dengan struktur asli Elementor (`{"content": [...], "page_settings": [], "version": "0.4", "title": "...", "type": "page"}`) yang siap diunduh atau diimpor kembali ke WordPress.

---

### 14.6. Get Existing Template Styles / Themes (Creatable Combobox)

- **Method**: `GET`
- **Path**: `/api/v1/templates/styles`
- **Autentikasi**: Tidak ada (publik).
- **Query Parameter Opsional**:
  - `q`: Pencarian substring nama tema/style (*case-insensitive*, maks 100 karakter).

#### Response 200 OK

```json
{
  "success": true,
  "message": "Template styles retrieved successfully",
  "data": {
    "styles": [
      "Classic Javanese",
      "Minimalist",
      "Modern Elegance",
      "Rustic Floral"
    ]
  }
}
```

---

### 14.7. Aturan Lifecycle Undangan Partner (PRD v7.0)

1. **Edit Konten Pasca-Publish (`PATCH /api/v1/invitations/:id/content`)**:
   - Partner dapat mengedit konten teks/foto/link pada undangan berstatus `'draft'` maupun `'published'` (selama belum `'expired'`, yakni `status != 'expired'` dan `expired_at > CURRENT_TIMESTAMP`) tanpa memotong kuota `partner_packages` lagi.
   - Sedangkan perubahan jadwal/lokasi acara utama (`PATCH /api/v1/invitations/:id`) tetap dikunci setelah undangan berstatus `'published'`.
2. **Masa Aktif 1 Bulan Kalender Saat Publish (`POST /api/v1/invitations/:invitation_id/publish`)**:
   - Saat undangan di-publish, `expired_at` otomatis di-set ke `CURRENT_TIMESTAMP + INTERVAL '1 month'` dan dikembalikan di `data.invitation.expired_at`.
3. **Response Khusus Undangan Expired pada Endpoint Publik (`GET /api/v1/public/invitations/:slug`)**:
   - Apabila undangan berstatus `'expired'` atau `expired_at <= CURRENT_TIMESTAMP`, backend mengembalikan **`410 Gone`** (bukan `404 Not Found`) dengan `Cache-Control: no-store`:
     ```json
     {
       "success": false,
       "message": "Masa aktif undangan telah berakhir",
       "errors": {
         "status": "invitation_expired"
       },
       "data": {
         "invitation": {
           "title": "Pernikahan Budi & Ani",
           "slug": "pernikahan-budi-ani",
           "status": "expired",
           "published_at": "2026-11-28T10:00:00Z",
           "expired_at": "2026-12-28T10:00:00Z"
         }
       }
     }
     ```

---

## 15. Invitation Media (Google Drive Partner)

Modul Invitation Media memfasilitasi partner untuk mengunggah gambar galeri (`image/jpeg`, `image/png`) dan musik latar (`audio/mpeg`) langsung ke akun Google Drive milik partner sendiri (folder `InviteU`), serta mencatat metadatanya ke tabel `storage_files` dan `invitation_media`.

### 15.1. Upload Invitation Media

- **Method**: `POST`
- **Path**: `/api/v1/invitations/:id/media`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan yang memiliki entitlement aktif add-on `google-drive-connect` pada undangan tersebut.
- **Content-Type**: `multipart/form-data`
- **Batas Ukuran Request**: Maksimal 10 MB + 64 KB overhead multipart (`http.MaxBytesReader`).

#### Request Multipart Fields

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `file` | binary (file part) | Ya | File media yang diunggah (maksimal 1 file per request, tidak boleh 0 byte, maksimal 10 MB). Hanya mendukung JPEG, PNG, dan MP3 berdasarkan deteksi *magic bytes*. |
| `template_section_id` | integer (form field) | Tidak | ID section pada template undangan (`> 0` dan wajib milik `template_id` dari undangan tersebut). Jika kosong/tidak dikirim, disimpan sebagai `NULL`. |
| `sort_order` | integer (form field) | Tidak | Urutan tampil media (`>= 0`, default `0`). |

#### Response 201 Created

```json
{
  "success": true,
  "message": "Invitation media uploaded successfully",
  "data": {
    "media": {
      "id": 1,
      "invitation_id": 12,
      "invitation_version_id": 15,
      "template_section_id": 6,
      "storage_file_id": 42,
      "file_id": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
      "file_type": "image",
      "mime_type": "image/jpeg",
      "original_name": "prewedding-photo.jpg",
      "size": 245760,
      "sort_order": 0,
      "created_at": "2026-11-11T05:00:00Z",
      "updated_at": "2026-11-11T05:00:00Z"
    }
  }
}
```

#### Tabel Kegagalan (Error Responses)

| HTTP Status | `errors` Key | Nilai Kode Error (`errors.<key>`) | Penyebab |
| :--- | :--- | :--- | :--- |
| `400 Bad Request` | `id` | `"invalid_invitation_id"` | Path parameter `:id` bukan integer positif (`<= 0` atau bukan angka). |
| `400 Bad Request` | `file` | `"file_required"` | Request bukan `multipart/form-data`, part `file` tidak disertakan, tidak dapat dibaca, atau berukuran 0 byte. |
| `400 Bad Request` | `file` | `"multiple_files_not_allowed"` | Request mengirim lebih dari satu part `file`. |
| `400 Bad Request` | `file` | `"file_too_large"` | Ukuran file melebihi 10 MB (10.485.760 byte) atau ukuran body multipart melebihi batas. |
| `400 Bad Request` | `file` | `"unsupported_file_type"` | *Magic bytes* (512 byte pertama) bukan `image/jpeg`, `image/png`, atau `audio/mpeg` (ID3 / raw MPEG Layer III frame sync). |
| `400 Bad Request` | `file` | `"invalid_image"` | File ber-header JPEG/PNG rusak atau gagal di-decode oleh `image.DecodeConfig`. |
| `400 Bad Request` | `file` | `"image_dimensions_too_large"` | Dimensi lebar atau tinggi gambar melebihi `6000 x 6000` piksel. |
| `400 Bad Request` | `template_section_id` | `"invalid_template_section_id"` | `template_section_id` bukan integer positif, terlalu panjang, atau bukan bagian dari `template_id` undangan. |
| `400 Bad Request` | `sort_order` | `"invalid_sort_order"` | `sort_order` bukan integer, bernilai negatif (`< 0`), atau terlalu panjang. |
| `401 Unauthorized` | - | - | Token JWT tidak disertakan atau tidak valid. |
| `403 Forbidden` | - | - | Role pengguna bukan `partner`. |
| `403 Forbidden` | `addon` | `"addon_required"` | Undangan target tidak memiliki entitlement aktif untuk add-on `google-drive-connect` (`status = 'active'` dan belum melewati `expires_at`). |
| `404 Not Found` | - | - | Undangan tidak ditemukan atau milik partner lain (`"message": "Invitation not found"`). |
| `409 Conflict` | `status` | `"invitation_is_not_draft"` | Undangan tidak berstatus `'draft'`, tidak memiliki versi `'draft'`, atau versi berpindah status saat upload berlangsung. |
| `409 Conflict` | `drive` | `"drive_not_connected"` | Partner belum menghubungkan akun Google Drive (belum ada baris di `user_drive_credentials`). |
| `409 Conflict` | `drive` | `"drive_revoked"` | Kredensial Google Drive berstatus `'revoked'` di database, atau Google mengembalikan `invalid_grant` saat pertukaran token (status di DB otomatis diperbarui menjadi `'revoked'`). |
| `409 Conflict` | `media` | `"gallery_limit_reached"` | Jumlah media bertipe `image` pada versi draft telah mencapai batas `gallery_limit` dari paket aktif partner. |
| `409 Conflict` | `media` | `"audio_limit_reached"` | Versi draft undangan sudah memiliki 1 file media bertipe `audio` (maksimal 1 MP3 per versi). |
| `500 Internal Server Error` | `drive` | `"drive_upload_failed"` | Kegagalan komunikasi atau respons error dari Google Drive API selain `invalid_grant` (status `500` digunakan karena kontrak belum mendefinisikan `502 Bad Gateway`). |
| `500 Internal Server Error` | - | - | Kesalahan konfigurasi server, dekripsi token, atau kegagalan transaksi database. |

#### Aturan Bisnis & Catatan Arsitektur

1. **Hanya Undangan Draft**:
   - Upload media hanya diizinkan pada undangan berstatus `'draft'` dan ditautkan ke `invitation_version_id` dari versi `'draft'` terbaru (`ORDER BY version_number DESC LIMIT 1`).
2. **Gate Add-on per Undangan**:
   - Berbeda dengan endpoint connect Drive yang memeriksa kepemilikan add-on di level partner, upload media mewajibkan entitlement aktif `addons.slug = 'google-drive-connect'` (`status = 'active'` dan `expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP`) spesifik pada `invitation_id` yang dituju di setiap request upload.
3. **Batas Ukuran, Format, dan Resolusi**:
   - Ukuran file maksimal **10 MB** baik untuk gambar (`image/jpeg`, `image/png`) maupun audio (`audio/mpeg`).
   - Validasi tipe menggunakan *magic bytes* (`http.DetectContentType` serta pemeriksaan header MPEG Audio Layer III frame sync untuk MP3 tanpa tag ID3), bukan ekstensi nama file dari klien.
   - Gambar wajib lolos `image.DecodeConfig` dengan dimensi `1 <= width <= 6000` dan `1 <= height <= 6000` piksel.
4. **Batas Audio (1 MP3 per Versi)**:
   - Setiap `invitation_version_id` hanya boleh memiliki maksimal **1** file dengan `file_type = 'audio'`.
5. **Batas Galeri (`gallery_limit` Fail-Open)**:
   - Kuota gambar (`file_type = 'image'`) dihitung per `invitation_version_id` terhadap `MAX(pl.limit_value)` dari tabel `package_limits` (`resource_key = 'gallery_limit'`) pada paket aktif partner.
   - Bersifat **fail-open**: apabila paket aktif partner tidak memiliki baris `gallery_limit` di `package_limits`, jumlah upload gambar tidak dibatasi.
6. **Manajemen Folder `"InviteU"` & File Privat**:
   - Pada upload pertama (saat `user_drive_credentials.drive_folder_id` bernilai `NULL`), backend secara *lazy* membuat folder bernama `"InviteU"` di Google Drive partner dan menyimpan ID-nya secara aman (`WHERE drive_folder_id IS NULL`). Jika folder dihapus oleh partner di Drive (HTTP 404 saat upload), backend otomatis membuat folder baru satu kali dan memperbarui `drive_folder_id`.
   - File disimpan sebagai **file privat** di Google Drive partner (tidak membuat permission publik `anyone/reader` pada slice ini). Nama file di Drive diseragamkan dengan pola `inv-<invitation_id>-v<version_id>-<unix_utc>-<8hex>.<ext>`, sedangkan nama asli dari klien disimpan di `storage_files.original_name` setelah disanitasi.
7. **Serialisasi Transaksi & Compensating Delete**:
   - Upload ke Google Drive dilakukan di luar transaksi database agar koneksi DB tidak tertahan selama I/O jaringan.
   - Setelah upload ke Drive berhasil, backend membuka transaksi singkat dan mengunci baris `invitations` (`FOR UPDATE`) diikuti `invitation_versions` (`FOR UPDATE`) dengan urutan yang identik seperti `PublishInvitation` dan `UpdateInvitationContent` guna mencegah *deadlock* dan memastikan upload serta publish terserialisasi.
   - Apabila re-check status draft, re-check kuota media, atau `INSERT` ke `storage_files` / `invitation_media` gagal di dalam transaksi, backend memanggil `DeleteFile` ke Google Drive (*compensating action*) agar tidak menyisakan file yatim (*orphan file*).

---

### 15.2. Get Invitation Media List

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/media`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (tidak di-gate add-on `google-drive-connect` dan tidak memerlukan koneksi Google Drive aktif).
- **Resolusi Working Version**: Mengikuti aturan yang sama dengan `GET /api/v1/invitations/:id/content` (versi `'draft'` terbaru; bila tidak ada, fallback ke `published_version_id`; bila masih tidak ada, fallback ke versi `'published'` terbaru).
- **Filter & Urutan**: Hanya menyertakan media dengan `storage_files.deleted_at IS NULL`, diurutkan berdasarkan `sort_order ASC, id ASC`, dibatasi maksimal `500` item (`maxListedMediaPerRequest = 500`).

#### Query Parameters

| Parameter | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `file_type` | string | Tidak | Filter tipe media: `"image"` atau `"audio"`. Nilai selain itu mengembalikan `400 Bad Request` (`errors.file_type = "invalid_file_type"`). |

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation media retrieved successfully",
  "data": {
    "invitation_id": 12,
    "version": {
      "id": 15,
      "version_number": 1,
      "status": "draft"
    },
    "media": [
      {
        "id": 1,
        "invitation_id": 12,
        "invitation_version_id": 15,
        "template_section_id": 6,
        "storage_file_id": 42,
        "file_id": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
        "file_type": "image",
        "mime_type": "image/jpeg",
        "original_name": "prewedding-photo.jpg",
        "size": 245760,
        "sort_order": 0,
        "created_at": "2026-11-11T05:00:00Z",
        "updated_at": "2026-11-11T05:00:00Z"
      }
    ]
  }
}
```

*Catatan*: Bila belum ada media pada working version, `"media"` dikembalikan sebagai array kosong `[]` (bukan `null`).

#### Tabel Kegagalan (Error Responses)

| HTTP Status | `errors` Key | Nilai Kode Error (`errors.<key>`) | Penyebab |
| :--- | :--- | :--- | :--- |
| `400 Bad Request` | `id` | `"invalid_invitation_id"` | Path parameter `:id` bukan integer positif (`<= 0` atau bukan angka). |
| `400 Bad Request` | `file_type` | `"invalid_file_type"` | Query parameter `file_type` diisi selain `"image"` atau `"audio"`. |
| `401 Unauthorized` | - | - | Token JWT tidak disertakan atau tidak valid. |
| `403 Forbidden` | - | - | Role pengguna bukan `partner`. |
| `404 Not Found` | - | - | Undangan tidak ditemukan atau milik partner lain (`"message": "Invitation not found"`). |
| `500 Internal Server Error` | - | - | Kesalahan database internal. |

---

### 15.3. Delete Invitation Media

- **Method**: `DELETE`
- **Path**: `/api/v1/invitations/:id/media/:media_id`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (tidak di-gate add-on `google-drive-connect`).

#### Response 200 OK

```json
{
  "success": true,
  "message": "Invitation media deleted successfully"
}
```

#### Tabel Kegagalan (Error Responses)

| HTTP Status | `errors` Key | Nilai Kode Error (`errors.<key>`) | Penyebab |
| :--- | :--- | :--- | :--- |
| `400 Bad Request` | `id` | `"invalid_invitation_id"` | Path parameter `:id` bukan integer positif (`<= 0` atau bukan angka). |
| `400 Bad Request` | `media_id` | `"invalid_media_id"` | Path parameter `:media_id` bukan integer positif (`<= 0` atau bukan angka). |
| `401 Unauthorized` | - | - | Token JWT tidak disertakan atau tidak valid. |
| `403 Forbidden` | - | - | Role pengguna bukan `partner`. |
| `404 Not Found` | - | - | Undangan tidak ditemukan / milik partner lain (`"message": "Invitation not found"`), atau `media_id` tidak ditemukan / sudah dihapus / milik undangan lain / milik versi lama non-draft (`"message": "Media not found"`). |
| `409 Conflict` | `status` | `"invitation_is_not_draft"` | Undangan tidak berstatus `'draft'` (`'published'` / `'expired'`) atau tidak memiliki versi `'draft'`. |
| `500 Internal Server Error` | - | - | Kesalahan transaksi database internal. |

#### Aturan Penghapusan, Pengaman Referensi, & Best-Effort Drive Delete

1. **Urutan Kunci Transaksi**:
   - Di dalam transaksi database, handler mengunci baris `invitations` (`FOR UPDATE`) terlebih dahulu, lalu mengunci baris `invitation_versions` berstatus `'draft'` terbaru (`FOR UPDATE`) dengan urutan yang sama persis seperti `UploadInvitationMedia` dan `PublishInvitation`.
2. **Hard-Delete `invitation_media` & Pengaman Referensi `storage_files`**:
   - Baris `invitation_media` dihapus permanen (`DELETE FROM invitation_media WHERE id = $1 AND invitation_version_id = $2 RETURNING storage_file_id`).
   - Sebelum menandai `storage_files.deleted_at` dan memanggil Google Drive, backend memeriksa apakah `storage_file_id` masih dirujuk oleh baris lain di `invitation_media`, `guest_media`, `template_assets`, atau `templates.thumbnail_file_id`.
   - Jika masih dirujuk, `storage_files.deleted_at` dibiarkan `NULL` dan file di Google Drive **tidak** dihapus.
   - Jika sudah tidak dirujuk lagi, `storage_files` di-*soft-delete* (`deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP`). Penghapusan ini langsung membebaskan kuota gambar (`gallery_limit`) maupun slot audio (1 MP3 per versi).
3. **Best-Effort Google Drive Delete Setelah Commit**:
   - Setelah transaksi DB di-commit, bila `provider = 'google_drive'`, file tidak lagi dirujuk, dan `user_drive_credentials.status = 'connected'`, backend memanggil `DeleteFile` ke Google Drive dengan `context.WithTimeout(context.Background(), 5*time.Second)` (walaupun add-on `google-drive-connect` sudah expired).
   - Kegagalan di Google Drive (termasuk `invalid_grant` yang mengubah status kredensial menjadi `'revoked'`, error jaringan/5xx, atau ketiadaan kredensial) dicatat di log server sebagai *orphan file* tanpa mencetak token, dan response HTTP ke klien **tetap `200 OK`**.

---

### 15.4. Stream Owner Invitation Media Content (Preview Partner)

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/media/:media_id/content`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Otorisasi**: Hanya partner pemilik undangan (tidak di-gate masa aktif add-on `google-drive-connect`).
- **Resolusi Working Version**: Mengambil media dari *working version* undangan (versi `'draft'` terbaru; bila tidak ada, fallback ke `published_version_id`; bila masih tidak ada, fallback ke versi `'published'` terbaru) dalam 1 query SQL.

#### Path & Request Headers

| Parameter / Header | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `:id` | integer (path) | Ya | ID undangan (`> 0`). |
| `:media_id` | integer (path) | Ya | ID media (`invitation_media.id > 0`). |
| `Range` | string (header) | Tidak | Dukungan *partial content* sesuai RFC 9110: `bytes=start-end`, `bytes=start-`, atau `bytes=-suffix`. Multi-range (mengandung koma) diabaikan dan dilayani penuh dengan `200 OK`. |

#### Response Sukses (`200 OK` / `206 Partial Content`)

- **Body**: Stream biner file langsung dari Google Drive (`io.Copy`, tanpa membaca seluruh file ke memori server).
- **Response Headers**:
  - `Content-Type`: Diambil dari `storage_files.mime_type` dengan whitelist (`image/jpeg`, `image/png`, `audio/mpeg`; selain itu `application/octet-stream`), **bukan** dari header Google Drive.
  - `X-Content-Type-Options: nosniff`
  - `Accept-Ranges: bytes`
  - `Content-Disposition: inline; filename="..."` (nama file disanitasi dan diformat dengan `mime.FormatMediaType` agar karakter non-ASCII aman).
  - `Cache-Control: private, no-store`
  - `Content-Length`: Ukuran byte stream yang dikirim (bila tersedia).
  - `Content-Range`: `bytes start-end/total` (khusus pada `206 Partial Content`).

#### Tabel Kegagalan (Error Responses)

| HTTP Status | `errors` Key | Nilai Kode Error (`errors.<key>`) | Penyebab |
| :--- | :--- | :--- | :--- |
| `400 Bad Request` | `id` | `"invalid_invitation_id"` | Path parameter `:id` bukan integer positif (`<= 0` atau bukan angka). |
| `400 Bad Request` | `media_id` | `"invalid_media_id"` | Path parameter `:media_id` bukan integer positif (`<= 0` atau bukan angka). |
| `401 Unauthorized` | - | - | Token JWT tidak disertakan atau tidak valid. |
| `403 Forbidden` | - | - | Role pengguna bukan `partner`. |
| `404 Not Found` | - | - | Undangan tidak ditemukan atau milik partner lain (`"message": "Invitation not found"`), atau media tidak ditemukan / bukan milik working version / sudah di-*soft-delete* / tidak ada di Google Drive (`"message": "Media not found"`). |
| `409 Conflict` | `drive` | `"drive_not_connected"` | Partner belum menghubungkan akun Google Drive. |
| `409 Conflict` | `drive` | `"drive_revoked"` | Kredensial Google Drive berstatus `'revoked'` di database, atau Google mengembalikan `invalid_grant` saat pertukaran token (status di DB otomatis diperbarui menjadi `'revoked'`). |
| `416 Range Not Satisfiable` | - | - | Header `Range` memiliki format tidak valid atau `start >= size` (disertai header `Content-Range: bytes */<size>`). |
| `500 Internal Server Error` | - | - | Kegagalan komunikasi dengan Google Drive API (`"message": "Could not retrieve media"`) atau kesalahan database internal sebelum streaming dimulai. |

---

### 15.5. Stream Public Invitation Media (Tamu Publik)

- **Method**: `GET`
- **Path**: `/api/v1/public/invitations/:slug/media/:media_id`
- **Autentikasi**: Publik (tanpa login).
- **Otorisasi & Isolasi Versi**: Hanya melayani media yang terikat pada versi yang sedang dipublikasikan (`invitations.published_version_id = invitation_versions.id` dengan `invitations.status = 'published'`, `invitation_versions.status = 'published'`, dan `invitations.expired_at IS NULL OR invitations.expired_at > CURRENT_TIMESTAMP`) serta `storage_files.deleted_at IS NULL`. Media dari versi `'draft'` tidak pernah terekspos ke rute publik.

#### Path & Request Headers

| Parameter / Header | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `:slug` | string (path) | Ya | Slug unik undangan yang telah dipublikasikan (`1..255` karakter). |
| `:media_id` | integer (path) | Ya | ID media (`invitation_media.id > 0`). |
| `If-None-Match` | string (header) | Tidak | Validasi cache terhadap `ETag`. Bila cocok dan request tidak membawa header `Range`, server membalas `304 Not Modified` tanpa memanggil Google Drive API. |
| `Range` | string (header) | Tidak | Single byte-range (`bytes=start-end`, `bytes=start-`, `bytes=-suffix`) diteruskan ke Google Drive (`206 Partial Content`). Multi-range diabaikan dan dilayani penuh (`200 OK`). |

#### Response Sukses (`200 OK` / `206 Partial Content` / `304 Not Modified`)

- **Body**: Stream biner file langsung dari Google Drive (`200`/`206`), atau kosong (`304`).
- **Response Headers**:
  - `Content-Type`: Whitelist dari `storage_files.mime_type` (`image/jpeg`, `image/png`, `audio/mpeg`; selain itu `application/octet-stream`).
  - `X-Content-Type-Options: nosniff`
  - `Accept-Ranges: bytes`
  - `Content-Disposition: inline; filename="..."` (via `mime.FormatMediaType`).
  - `Cache-Control: public, max-age=300` (5 menit).
  - `ETag`: `"m-<media_id>-<storage_file_id>-<size>-<updated_at_nano>"` (deterministik tanpa mengekspos `file_id` Google Drive).
  - `Content-Length` & `Content-Range` (untuk `206 Partial Content`).

#### Tabel Kegagalan (Error Responses)

| HTTP Status | Body / Pesan | Header Tambahan | Penyebab |
| :--- | :--- | :--- | :--- |
| `404 Not Found` (Seragam) | `{"success": false, "message": "Media not found"}` | `Cache-Control: no-store` | `:slug` atau `:media_id` tidak valid, undangan tidak ditemukan, berstatus `'draft'`, sudah `'expired'`, media milik undangan lain, media dari versi `'draft'`, media sudah *soft-deleted*, kredensial Google Drive partner tidak ada / `'revoked'` / `invalid_grant`, atau file tidak ditemukan di Google Drive (`404`). |
| `416 Range Not Satisfiable` | `{"success": false, "message": "Requested range not satisfiable"}` | `Cache-Control: no-store`, `Content-Range: bytes */<size>` | Format header `Range` rusak atau `start >= size`. |
| `500 Internal Server Error` | `{"success": false, "message": "Could not retrieve media"}` | `Cache-Control: no-store` | Kegagalan komunikasi dengan Google Drive API (5xx/timeout) atau kesalahan database sebelum header stream dikirim. |

#### Catatan Arsitektur, Keamanan, & Operasional Streaming
1. **HTTP Client Khusus Streaming (Tanpa Total Timeout)**:
   - Pemanggilan `GoogleStorage.OpenFile` menggunakan client HTTP streaming yang tidak membatasi total waktu pembacaan body (`http.Client.Timeout = 0`), melainkan membatasi waktu tunggu header (`ResponseHeaderTimeout = 15s`) dan mengikat siklus hidup stream pada context request klien. Hal ini mencegah terputusnya pemutaran audio/video berukuran besar pada koneksi tamu yang lambat.
2. **Kerahasiaan ID Drive & Pencegahan Open Proxy**:
   - Klien hanya mengirimkan integer `:media_id`. `storage_files.file_id` (ID Google Drive) hanya diambil dari hasil join database dan tidak pernah disertakan pada header (`ETag`, `Content-Disposition`) maupun body error.
3. **CORS & Rate Limiting**:
   - Apabila frontend memanggil endpoint streaming lintas origin (misalnya melalui elemen `<audio>`/`<img>` dengan `crossorigin` atau `fetch` dengan header `Range`), reverse proxy / CORS perlu mengizinkan header request `Range` dan `If-None-Match` serta mengekspos header response `Accept-Ranges`, `Content-Range`, `Content-Length`, dan `ETag`.
   - Endpoint publik ini belum memiliki middleware rate limiter di aplikasi Go; pembatasan laju (*rate limiting*) terhadap scraping/penyalahgunaan bandwidth sebaiknya diterapkan di level reverse proxy / API Gateway / CDN (bersama pemanfaatan `Cache-Control: public, max-age=300` dan `ETag`).

---

## 16. Admin Reports (Sales & Revenue)

### 16.1. Get Sales & Revenue Report

- **Method**: `GET`
- **Path**: `/api/v1/admin/reports/sales-revenue`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("admin")`)
- **Otorisasi**: Hanya `admin` (murni baca dan agregasi dari `payments` dan `order_items`, tidak menulis ke tabel mana pun).

#### Query Parameters

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `from` | string (`YYYY-MM-DD`) | Tidak | 29 hari sebelum hari ini | Tanggal awal rentang laporan (inklusif mulai pukul `00:00:00`), dikirim ke SQL sebagai string. Jika `from` dikirim, `to` juga wajib dikirim. |
| `to` | string (`YYYY-MM-DD`) | Tidak | Hari ini | Tanggal akhir rentang laporan (inklusif hingga akhir hari `< to + 1 day`). Maksimal panjang rentang 366 hari. |
| `group_by` | string | Tidak | `"week"` | Pengelompokan periode: `"day"`, `"week"`, atau `"month"`. Untuk `"week"`, bucket berdurasi 7 hari dimulai dari `from`, dan bucket terakhir dipotong pada tanggal `to`. |
| `type` | string | Tidak | `"all"` | Filter jenis pendapatan: `"all"`, `"package"` (`item_type = 'package'`), atau `"addon"` (`item_type = 'addon'`, mencakup seluruh add-on). |
| `q` | string | Tidak | `""` | Pencarian opsional pada nama package/add-on (`order_items.item_name`). Maksimum 100 karakter (lebih dari 100 karakter menghasilkan `400 Bad Request`). Pencocokan bersifat sebagian (*substring*), tidak peka huruf besar-kecil (*case-insensitive* `ILIKE`), serta karakter `%`, `_`, dan `\` di-escape sehingga diperlakukan sebagai karakter literal (bukan wildcard SQL). Nilai kosong atau hanya spasi memberikan hasil yang sama dengan tanpa parameter `q`. |

#### Response 200 OK

```json
{
  "success": true,
  "message": "Sales and revenue report retrieved successfully",
  "data": {
    "summary": {
      "successful_transactions": 1248,
      "total_amount": 148600000,
      "package_revenue": 120700000,
      "addon_revenue": 27900000,
      "average_amount": 119071,
      "previous_period": {
        "transactions_change_percent": 8.1,
        "amount_change_percent": 12.4
      }
    },
    "periods": [
      {
        "label": "15 - 21 Okt",
        "start": "2026-10-15",
        "end": "2026-10-21",
        "transactions": 168,
        "package_revenue": 17400000,
        "addon_revenue": 3600000,
        "total": 21000000,
        "average": 125000
      }
    ],
    "best_period": {
      "start": "2026-11-05",
      "end": "2026-11-11",
      "total": 27500000
    }
  }
}
```

#### Aturan Perhitungan & Catatan Arsitektur
1. **Sumber Angka & Status**:
   - Hanya menghitung transaksi dengan `payments.status = 'paid'` dan `payments.paid_at IS NOT NULL`.
   - Seluruh angka pendapatan dihitung dari `order_items.subtotal` yang dibulatkan ke integer Rupiah (`int64`), dengan `total = package_revenue + addon_revenue` dan jumlah transaksi `COUNT(DISTINCT payments.id)`.
2. **Perilaku Filter Pencarian `q` terhadap `summary`, `previous_period`, `periods`, dan `best_period`**:
   - Bila parameter `q` diberikan (tidak kosong setelah trim), filter `order_items.item_name ILIKE $q ESCAPE '\'` diterapkan secara **konsisten di seluruh bagian laporan**:
     - **`summary`**: Hanya menghitung `successful_transactions`, `package_revenue`, `addon_revenue`, `total_amount`, dan `average_amount` dari item yang namanya cocok dengan `q` pada rentang `[from, to]`.
     - **`previous_period`**: Perhitungan `transactions_change_percent` dan `amount_change_percent` juga hanya membandingkan item yang cocok dengan `q` pada rentang `[from, to]` terhadap item yang cocok dengan `q` pada periode sebelumnya (`[from - N days, from - 1 day]`).
     - **`periods` & `best_period`**: Angka `transactions`, `package_revenue`, `addon_revenue`, `total`, dan `average` di setiap bucket periode (serta pemilihan `best_period`) hanya menjumlahkan item yang namanya cocok dengan `q`. Bucket tanggal yang tidak memiliki transaksi yang cocok tetap dikembalikan dengan nilai `0`.
3. **Perbandingan Periode Sebelumnya (`previous_period`)**:
   - Membandingkan rentang `[from, to]` (berdurasi $N$ hari) terhadap rentang $N$ hari tepat sebelumnya (`[from - N days, from - 1 day]`).
   - Bila nilai pada periode sebelumnya adalah `0`, `transactions_change_percent` / `amount_change_percent` bernilai `null`.
4. **Periode Terbaik (`best_period`)**:
   - Diambil dari bucket pada `periods` dengan nilai `total` tertinggi (`total > 0`). Bila seluruh bucket bernilai `0`, `best_period` bernilai `null`.

---

## 17. Guest Media / Video Greeting & Export CSV RSVP (PRD v7.0)

Modul ini menangani fitur **Add-on Video Greeting (`video-greeting`)** yang menyimpan kiriman video/audio ucapan dari Tamu langsung ke Google Drive milik Partner, serta **Export CSV RSVP** untuk Partner.

### 17.1. Upload Video/Audio Ucapan Tamu (Publik)

- **Method**: `POST`
- **Path**: `/api/v1/public/invitations/:slug/guest-media` *(alias: `/api/v1/public/invitations/:slug/video-greetings`)*
- **Autentikasi**: Tidak ada (publik).
- **Content-Type**: `multipart/form-data`
- **Aturan Bisnis (PRD v7.0 Bab 6)**:
  - Undangan harus berstatus `'published'` dan belum expired (mengembalikan **`410 Gone`** bila sudah expired).
  - **Gate Add-on Ketat**: Undangan wajib memiliki entitlement aktif di `invitation_addon_entitlements` untuk add-on `addons.slug = 'video-greeting'` (`403 Forbidden`, `errors.addon = "video_greeting_addon_required"` bila belum aktif).
  - **Google Drive Partner**: Akun Partner pemilik undangan wajib sudah terhubung ke Google Drive (`user_drive_credentials.status = 'connected'`); bila belum atau revoked mengembalikan **`503 Service Unavailable`**. Partner yang membeli add-on `video-greeting` juga diizinkan mengakses `GET /api/v1/users/me/drive/connect`.
  - **Batas Kuota**: Maksimal **50 media** per undangan (`409 Conflict`, `errors.quota = "guest_media_quota_exceeded"`).
  - **Batas File & Durasi**: Maksimal **15 MB**, format tervalidasi *magic bytes* **MP4 (`video/mp4`), MOV (`video/quicktime`), WebM (`video/webm`), dan MP3 (`audio/mpeg`)**, serta durasi opsional maksimal **20 detik**.

#### Request Multipart Fields

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `name` | string | Ya | Nama tamu pengirim ucapan (1–255 karakter; alias `guest_name`). |
| `file` | binary (file part) | Ya | File video (`.mp4`, `.mov`, `.webm`) atau audio (`.mp3`), maks 15 MB. |
| `duration` | number | Tidak | Durasi media dalam detik (`> 0` dan `<= 20`). |
| `phone` | string | Tidak | Nomor telepon tamu (maks 50 karakter). |
| `email` | string | Tidak | Email tamu (maks 255 karakter). |
| `rsvp_id` | integer | Tidak | Opsional ID RSVP tamu pada undangan yang sama untuk menautkan ucapan ke data RSVP-nya. |

### 17.2. List & Stream Video Greeting Publik

- **List**: `GET /api/v1/public/invitations/:slug/guest-media` *(alias: `/video-greetings`)* — mendukung `?page=`, `?limit=`, `?media_type=video|audio`.
- **Stream**: `GET /api/v1/public/invitations/:slug/guest-media/:media_id/stream` *(alias: `/video-greetings/:media_id/stream`)* — men-stream file langsung dari Google Drive Partner dengan `Content-Disposition: inline`.
- Flag `data.invitation.video_greeting_enabled` (`true`/`false`) juga disertakan pada `GET /api/v1/public/invitations/:slug`.

### 17.3. Dashboard Partner: List, Stream/Download, & Moderasi Video Greeting

- **List**: `GET /api/v1/invitations/:id/guest-media` *(alias: `/video-greetings`)* — Bearer Token Partner; mendukung `?page=`, `?limit=`, `?media_type=video|audio`, `?search=`.
- **Stream / Download**: `GET /api/v1/invitations/:id/guest-media/:media_id/stream` *(alias: `/video-greetings/:media_id/stream`)* — tambahkan `?download=true` untuk mengunduh file (`Content-Disposition: attachment`).
- **Retensi 14 Hari Pasca-Expired (PRD v7.0 Bab 6)**: Apabila `CURRENT_TIMESTAMP > invitations.expired_at + INTERVAL '14 days'`, endpoint List & Stream Partner mengembalikan **`410 Gone`** (`errors.retention = "guest_media_retention_expired"`).
- **Hapus / Moderasi**: `DELETE /api/v1/invitations/:id/guest-media/:media_id` *(alias: `/video-greetings/:media_id`)* — menghapus baris `guest_media`, menandai `storage_files.deleted_at`, dan menghapus file secara *best-effort* dari Google Drive Partner.

### 17.4. Export CSV Daftar RSVP Partner (PRD v7.0 Bab 7.2)

- **Method**: `GET`
- **Path**: `/api/v1/invitations/:id/rsvps/export`
- **Autentikasi**: Bearer Token (`AuthRequired` + `RequireRole("partner")`)
- **Query Parameter Opsional**:
  - `attendance_status`: `"attending"` atau `"not_attending"`
  - `search`: Pencarian nama tamu (*case-insensitive*)
- **Output**: File CSV ber-UTF-8 BOM (`Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="rsvp-<slug>.csv"`) dengan kolom `ID,Nama Tamu,Status Kehadiran,Jumlah Tamu,Ucapan/Pesan,Waktu Submit` dan sanitasi formula injection Excel.

---

## 18. Admin Workspace: Dashboard Summary, Transaction Monitoring, Export CSV, & Tier Entitlement (PRD v7.0)

Seluruh endpoint pada modul ini menggunakan HTTP **`GET`** dan wajib diautentikasi dengan Bearer Token role **`admin`**.

### 18.1. Admin Dashboard Summary (Finansial & Operasional)

- **Method**: `GET`
- **Path**: `/api/v1/admin/dashboard/summary`
- **Query Parameter Opsional**:
  - `start_date`: Tanggal awal (`YYYY-MM-DD`, default 30 hari terakhir UTC).
  - `end_date`: Tanggal akhir (`YYYY-MM-DD`, default hari ini UTC).
  - `group_by`: Pengelompokan grafik tren — `"day"` (default), `"week"`, atau `"month"`.
  - `item_type` *(alias `type`)*: Filter omzet — `"all"` (default), `"package"`, atau `"addon"`.
- **Output `data`**:
  - `period`: Rentang periode aktif & periode pembanding sebelumnya.
  - `financial`: `successful_transactions`, `total_revenue`, `package_revenue`, `addon_revenue`, `average_order_value`, `previous_period` (beserta `%` pertumbuhan transaksi & omzet), `best_period`, `trend[]`, dan `tier_breakdown[]` (`tier` 1/2/3, `transactions_count`, `total_revenue`).
  - `operational`: `pending_template_approvals`, `total_templates`, `published_templates`, `total_partners`, `active_partners`, `inactive_partners`, `total_invitations`, `published_invitations`, `expired_invitations`, `draft_invitations`, `video_greeting_adoptions`, `pending_orders`.

### 18.2. Admin Transaction Monitoring (Daftar & Detail Lintas Partner)

- **List**: `GET /api/v1/admin/transactions`
  - Query parameter opsional: `page` (default `1`), `limit` (default `20`, maks `100`), `status` (`pending|paid|failed|expired|cancelled|refunded`), `item_type` (`package|addon`), `start_date`, `end_date`, `search` *(alias `q` — cari berdasarkan order number, nama/email partner, nomor invoice, atau nama item)*.
  - Mengembalikan `summary` (`total_matching`, `paid_count`, `pending_count`, `failed_or_expired_count`, `total_paid_amount`), daftar `transactions[]` (lengkap dengan data `partner`, `payment`, dan `items[]`), serta `pagination`.
- **Detail**: `GET /api/v1/admin/transactions/:id`
  - Mengembalikan detail lengkap satu transaksi/order lintas partner (`404 Not Found` bila tidak ada).

### 18.3. Export Laporan Transaksi ke CSV / Excel

- **Method**: `GET`
- **Path**: `/api/v1/admin/transactions/export`
- **Query Parameter Opsional**: Sama dengan `GET /api/v1/admin/transactions` (`status`, `item_type`, `start_date`, `end_date`, `search`/`q`).
- **Output**: File CSV ber-UTF-8 BOM (`Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="transactions-report-<YYYYMMDD>.csv"`) yang langsung terbaca rapi di Microsoft Excel/Google Sheets dengan proteksi formula injection.

### 18.4. Aturan Tier Paket, Lock Anti-Downgrade, & Upgrade Tier Otomatis (PRD v7.0 Bab 4.2)

- **Order Paket (`POST /api/v1/orders`)**:
  - Menyimpan snapshot tier (`allowed_template_tiers_snapshot`) dari `package_template_tiers` ke `order_items`.
  - **Lock Anti-Downgrade**: Apabila Partner masih memiliki paket aktif dengan sisa kuota (`invitation_used < invitation_quota`) dan mencoba membeli paket dengan tier tertinggi lebih rendah, request ditolak dengan **`409 Conflict`** (`errors.package = "package_downgrade_not_allowed"`).
- **Webhook Midtrans (`POST /api/v1/payments/midtrans/notification`)**:
  - Mengisi kolom `partner_packages.allowed_template_tiers` saat mengaktifkan paket baru (kompatibel dengan migrasi `000053`).
  - **Upgrade Tier Otomatis**: Bila Partner membeli paket tier lebih tinggi sementara masih ada sisa kuota pada paket aktif sebelumnya, `allowed_template_tiers` paket aktif lama otomatis diperluas mencakup tier baru.
- **Validasi Akses Template (`POST /api/v1/invitations` & `POST /api/v1/invitations/:invitation_id/publish`)**:
  - Apabila `templates.tier` tidak termasuk dalam `allowed_template_tiers` paket aktif Partner yang masih memiliki kuota, backend menolak dengan **`403 Forbidden`** (`errors.template = "template_tier_not_allowed"`).








---

## 19. Package Catalog Management & Client Catalog Orders

Modul ini menghubungkan alur promosi katalog per paket antara **Admin → Partner → Client (Calon Pengantin) → Dashboard Partner**:
1. **Admin** membuat katalog promosi untuk setiap package (`package_catalogs`, relasi 1-to-1 `UNIQUE(package_id)`): nama katalog, deskripsi, upload gambar flyer, dan pilih package.
2. **Partner** melihat katalog untuk package yang sudah dibeli (`partner_packages` aktif), menyalin link publik (`share_path`), lalu membagikannya ke calon pengantin (Client).
3. **Client (publik, tanpa login)** membuka link katalog Partner, melihat flyer, memilih desain template yang termasuk dalam tier package tersebut, mengisi form pemesanan (6 field wajib + catatan koordinasi via WhatsApp), lalu submit ke `client_catalog_orders`.
4. **Partner** melihat seluruh pesanan masuk dari Client di Dashboard & halaman Catalog, menghubungi via WhatsApp, serta memperbarui status pengerjaan pesanan.

> **Helper Frontend Siap Pakai**: Seluruh DTO, pemanggil API, serta utilitas URL (`resolveCatalogFlyerUrl`, `buildPartnerCatalogShareUrl`, `buildClientWhatsAppUrl`) sudah tersedia di `frontend- next.js/lib/catalog-api.ts`.

### 19.1. Database Tables (Migration `000058`)

- **`package_catalogs`**: `id`, `package_id` (`UNIQUE`, FK `packages.id`), `name`, `slug` (`UNIQUE`), `description`, `flyer_url`, `flyer_storage_path`, `status` (`active` | `inactive`), `created_by` (FK `users.id`), `created_at`, `updated_at`.
- **`client_catalog_orders`**: `id`, `order_code` (`UNIQUE`, format `CAT-YYYYMMDD-XXXXXX`), `catalog_id` (FK `package_catalogs.id`), `partner_id` (FK `users.id`), `template_id` (FK `templates.id`), `client_name`, `client_contact`, `bride_name`, `groom_name`, `event_date` (`DATE`), `event_location`, `status` (`new` | `contacted` | `in_progress` | `completed` | `cancelled`), `created_at`, `updated_at`.

### 19.2. Admin Catalog Management (Role: `admin`)

Semua endpoint di bawah wajib Bearer Token role **`admin`**:

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/catalogs` | Daftar semua katalog beserta info package, `allowed_template_tiers`, pembuat, dan `orders_count`. |
| `GET` | `/api/v1/admin/catalogs/:id` | Detail satu katalog. |
| `POST` | `/api/v1/admin/catalogs` | Membuat katalog baru untuk 1 package. Mendukung `multipart/form-data` (upload file `flyer` JPG/PNG/WebP maks 5 MB) maupun `application/json`. Mengembalikan **`409 Conflict`** jika `package_id` sudah memiliki katalog. |
| `PATCH` | `/api/v1/admin/catalogs/:id` | Memperbarui `name`, `description`, `package_id`, `status`, atau mengganti gambar `flyer` (`multipart/form-data` maupun `application/json`). |
| `DELETE` | `/api/v1/admin/catalogs/:id` | Menghapus katalog (mengembalikan **`409 Conflict`** jika sudah memiliki pesanan klien — nonaktifkan via `PATCH status: "inactive"`). |

#### Field `POST / PATCH /api/v1/admin/catalogs`

| Field | Tipe | Wajib (Create) | Keterangan |
| :--- | :--- | :--- | :--- |
| `name` | string | Ya | Nama katalog (maks 255 karakter). |
| `package_id` | integer | Ya | ID package di tabel `packages` (1 package = 1 katalog). |
| `description` | string | Tidak | Deskripsi katalog. |
| `flyer` | file | Tidak | File gambar JPG/PNG/WebP maks 5 MB (khusus `multipart/form-data`). |
| `flyer_url` | string | Tidak | URL flyer alternatif (jika tidak upload file). |
| `status` | string | Tidak | `"active"` (default) atau `"inactive"`. |

### 19.3. Serve Catalog Flyer (Publik, Tanpa Auth)

- **Method**: `GET`
- **Path**: `/api/v1/catalogs/:id/flyer`
- Menayangkan file gambar flyer yang di-upload Admin dengan header `Cache-Control: public, max-age=3600`.

### 19.4. Partner Catalog & Incoming Client Orders (Role: `partner`)

Semua endpoint di bawah wajib Bearer Token role **`partner`**:

- **`GET /api/v1/partner/catalogs`** *(opsional `?owned_only=true`)*:
  - Mengembalikan daftar katalog aktif dengan flag **`is_unlocked`** (`true` jika Partner memiliki `partner_packages` aktif untuk `package_id` katalog tersebut) dan **`share_path`** (format `"/katalog/<partner_id>/<catalog_slug>"` jika unlocked).
- **`GET /api/v1/partner/catalog-orders`**:
  - Mengembalikan pesanan klien yang masuk **khusus untuk Partner yang login** (`orders[]`, `summary` per status, dan `pagination`).
  - Query opsional: `page`, `limit`, `status` (`all|new|contacted|in_progress|completed|cancelled`), `catalog_id`, `q` (cari berdasarkan kode pesanan, nama klien, kontak, atau nama mempelai).
- **`GET /api/v1/partner/catalog-orders/:id`**:
  - Detail satu pesanan milik Partner (`404 Not Found` untuk pesanan milik Partner lain).
- **`PATCH /api/v1/partner/catalog-orders/:id/status`**:
  - Body JSON: `{ "status": "contacted" }` (`new` | `contacted` | `in_progress` | `completed` | `cancelled`).

### 19.5. Public Client Catalog & Order Form (Publik, Tanpa Auth)

Konvensi rute halaman FE untuk Client: **`/katalog/[partnerId]/[slug]`** (cocok dengan `share_path` dari `/api/v1/partner/catalogs`).

- **`GET /api/v1/public/catalogs/:partner_id/:slug`**:
  - Memverifikasi katalog `active`, partner `active`, dan partner memiliki paket aktif untuk katalog tersebut (`404 Not Found` jika tidak memenuhi).
  - Mengembalikan:
    - `catalog`: info katalog + `flyer_url` + info package & `allowed_template_tiers`
    - `partner`: `{ id, name, phone }` *(email tidak diekspos)*
    - `templates[]`: daftar template berstatus `'publish'` yang sesuai `allowed_template_tiers` package katalog
    - `order_note`: `"Untuk informasi dan kelengkapan data undangan lebih lanjut akan dikonfirmasi melalui WhatsApp."`
- **`POST /api/v1/public/catalogs/:partner_id/:slug/orders`**:
  - Body JSON (seluruh field wajib):
    ```json
    {
      "template_id": 22,
      "client_name": "Rina Putri",
      "client_contact": "081234567890",
      "bride_name": "Rina Putri",
      "groom_name": "Andi Pratama",
      "event_date": "2027-03-20",
      "event_location": "Gedung Ksirarnawa, Denpasar"
    }
    ```
  - Backend memvalidasi `template_id` berstatus `'publish'` dan termasuk dalam `allowed_template_tiers` package katalog, lalu mengembalikan **`201 Created`** beserta `order` (`order_code`, `status: "new"`, detail template & katalog) dan `order_note`.

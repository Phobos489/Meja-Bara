# Meja Bara

1. Import the tables (the `meja_bara` database must already exist): `mysql -u root -p < backend/skema.sql`
2. Run the backend: `cd backend && go mod tidy && DB_USER=root DB_PASS=password go run .`
   (PowerShell: `$env:DB_PASS="password"; go run .`)
3. Run the frontend: `npm install && npm run dev`

Production: use a dedicated MySQL user (SELECT, INSERT, and UPDATE only), HTTPS via a reverse proxy, and a real payment gateway with signed webhooks.

## Account update

Run `backend/migrasi.sql` once, then `go mod tidy && go run .`

## Add-on orders, 10-second edit window, cooking estimate

Run `backend/migrasi_pesanan.sql` once on an existing database (a fresh import via `meja_bara.sql` already includes it), then restart the backend.
- Customers who have already placed an order can add more orders at any time (for dine-in, they are automatically attached to the same table for 2 hours).
- Order items can only be reduced, removed, or cancelled within 10 seconds of payment. After that, the order is locked.
- Cooking estimate per order: the longest-cooking dish + 1 minute for every 2 additional portions. The cooking time of each menu item is stored in the `menu.menit_masak` column.

## Cooking schedule, takeaway, cash

Run `backend/migrasi_tunai.sql` once on an existing database, then **restart the Go backend** (`go run .`). Without a restart, the cooking schedule is not sent to the browser and the cooking estimate appears too early.
- Reservations: food is only cooked when the reservation date and time arrive; before that, there is no cooking estimate.
- Takeaway: the pickup time is typed in (e.g. 19.30) and must be at least 1 hour after the time of ordering. Food is cooked shortly before the pickup time.
- Online delivery: once all dishes are cooked, the status changes to "Pesanan dikirim" (order shipped).
- Dine-in: cash payment is available (pay at the cashier).
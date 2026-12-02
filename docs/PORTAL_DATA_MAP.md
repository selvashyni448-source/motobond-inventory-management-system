# Portal pages, API endpoints, MongoDB Atlas collections and Postman requests

All data is stored in MongoDB Atlas, database `motobond_inventory`.
Collections: `products`, `vendors`, `rolls`, `transactions`, `counters`, `enquiries`.

## Employee Portal (`/employee`)

| Page | What it shows or does | API endpoints | Atlas collections | Postman folder > request |
|---|---|---|---|---|
| Inventory | All products, search by name/SKU, roll count, total metres, remaining length of each roll | `GET /api/inventory`, `GET /api/products/:id/rolls` | `products`, `rolls` | 3. Inventory > Inventory (all) / Inventory search; 1. Products > Get rolls of a product |
| Add Stock | Select product and vendor, rolls, length per roll, price, invoice, date | `GET /api/products?active=true`, `GET /api/vendors?active=true`, `POST /api/stock/receive` | reads `products`, `vendors`; writes `rolls`, `transactions`, `counters` | 5. Stock operations > Receive stock |
| Cut Tape | Pick a roll, enter length, remaining length is calculated and saved on the same roll | `GET /api/products/:id/rolls`, `POST /api/stock/cut` | updates `rolls.remainingLength`; writes `transactions` | 5. Stock operations > Cut tape / Cut too much (expect 400) |
| Stock History | Received and consumed stock with product, roll, date and time | `GET /api/stock/history` (same as `/api/transactions`) | `transactions` (with `products`, `rolls`, `vendors`) | 6. Transactions > List transactions / Only cuts / Only receipts |

## Admin Portal (`/admin`): all of the above plus

| Page | What it shows or does | API endpoints | Atlas collections | Postman folder > request |
|---|---|---|---|---|
| Dashboard | Total products, rolls, metres, inventory value, low-stock list, recent movements | `GET /api/dashboard` | `products`, `rolls`, `transactions` | 7. Dashboard > Dashboard summary |
| Products | Add, edit, deactivate; SKU, category, width, thickness, brand, roll length, prices, minimum stock | `GET/POST /api/products`, `PUT /api/products/:id`, `PATCH /api/products/:id/active` | `products` | 1. Products > Create / Update / Deactivate |
| Vendors | Add, edit; contact details; purchase history; products bought per vendor | `GET/POST /api/vendors`, `PUT /api/vendors/:id`, `GET /api/vendors/:id/purchases` | `vendors`, `transactions` | 2. Vendors > all requests |
| Rolls | Every roll, status, remaining length, full movement history | `GET /api/rolls`, `GET /api/rolls/:id` | `rolls`, `transactions` | 4. Rolls > all requests |

## Prove the connection in 2 minutes

1. In Atlas open **Database > Browse Collections > rolls** and note any roll, for example `RL-000001`, and its `remainingLength`.
2. In Postman run **4. Rolls > Roll by roll code**, then **5. Stock operations > Cut tape**.
3. Refresh Atlas: `remainingLength` has dropped and a new `CUT` document appears in `transactions`.
4. Open the portal **Cut Tape** or **Stock History** page: the same change is shown there.

The portal, Postman and Atlas all read and write the same database.

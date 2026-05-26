# Sales Portal (Vue 3)

Vue 3 SPA for the Frappe app **sales_mgmt**, built with [frappe-ui](https://github.com/frappe/frappe-ui). It provides a lightweight sales UI for customers, items, sales orders, invoices, payments, and a dashboard—backed by standard ERPNext DocTypes and custom `sales_mgmt` API methods.

## Prerequisites

- A running [Frappe bench](https://frappeframework.com/docs/user/en/installation) with the `sales_mgmt` app installed
- Frappe site available (default: `mysite.local` on port `8000`)
- Node.js 18+ and npm

## Development

1. Start the bench (`bench start` or `bench serve` on port 8000).
2. From the bench root:

```bash
cd frontend/sales-portal
npm install
npm run dev
```

3. Open http://localhost:5173 and sign in with a Frappe user (e.g. `Administrator` or a user with sales roles).

Vite proxies `/api`, `/assets`, `/files`, `/private`, and `/printview` to Frappe and sets the site via `X-Frappe-Site-Name` (see `vite.config.js`).

## Configuration

| Setting | Location | Default |
|--------|----------|---------|
| Frappe site | `vite.config.js`, `VITE_FRAPPE_SITE` | `mysite.local` |
| Frappe port | `vite.config.js` | `8000` |
| Dev server port | `vite.config.js` | `5173` |
| Production route | frappe-ui build config | `/portal` |

Override the site in development:

```bash
VITE_FRAPPE_SITE=your-site.local npm run dev
```

Health check: `GET /api/method/sales_mgmt.api.health.ping`

## Production build

```bash
npm run build
```

The frappe-ui Vite plugin writes assets into the Frappe app:

- **Assets:** `apps/sales_mgmt/sales_mgmt/public/portal/`
- **Entry HTML:** `apps/sales_mgmt/sales_mgmt/www/portal.html`
- **URL:** `/portal` (base `/assets/sales_mgmt/portal/`)

A local `dist/` folder may also be produced depending on your build setup; the canonical deployment target is the `sales_mgmt` app paths above.

After building, reload assets on the bench if needed and open the portal from the Frappe apps screen or `/portal`.

## Project layout

```
src/
├── pages/          # Login, dashboard, customers, items, orders, invoices
├── components/     # Layout, sidebar, line items editor, dashboard widgets
├── composables/    # Permissions, list search
├── data/           # Session, navigation, permissions state
└── lib/            # Frappe API client, format, print, notifications
```

## Backend API (sales_mgmt)

Custom whitelisted methods used by the portal:

| Area | Method |
|------|--------|
| Health / session | `sales_mgmt.api.health.ping`, `get_session_info` |
| Permissions | `sales_mgmt.api.permission.get_my_permissions` |
| Orders | `sales_mgmt.api.order.create_order_from_cart`, `submit_document`, `make_invoice_from_order` |
| Payments | `sales_mgmt.api.payment.record_payment` |
| Reports | `sales_mgmt.api.report.get_dashboard_summary` |
| Print | `sales_mgmt.api.print.get_print_urls` |

CRUD for Customer and Item uses Frappe REST (`/api/resource/...`). Lists use frappe-ui `createListResource` against DocTypes.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with Frappe proxy |
| `npm run build` | Production build into `sales_mgmt` |
| `npm run preview` | Preview production build locally |

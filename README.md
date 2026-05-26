# Sales Portal (Vue 3)

Frontend SPA cho app **sales_mgmt**, dùng [frappe-ui](https://github.com/frappe/frappe-ui).

## Chạy dev

1. Frappe bench phải đang chạy (`bench start` hoặc `bench serve` trên port 8000).
2. Site: `mysite.local`

```bash
cd frontend/sales-portal
npm install
npm run dev
```

Mở http://localhost:5173 — đăng nhập bằng user Frappe (ví dụ `Administrator`).

## Cấu hình

- Proxy Frappe: `vite.config.js` → site `mysite.local`, port `8000`
- API health: `GET /api/method/sales_mgmt.api.health.ping`

## Build

```bash
npm run build
```

Output trong `dist/`.

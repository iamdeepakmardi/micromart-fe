# 🛒 MicroMart Frontend (mecromart FE)

**Modern, Minimal, Responsive Neo-Brutalist E-Commerce Experience** deployed globally on **Cloudflare Pages**, engineered to integrate with the MicroMart distributed microservices backend.

🌐 **Live Production Deployment**: [https://micromart-fe.pages.dev](https://micromart-fe.pages.dev)

---

## 🎨 Neo-Brutalist Aesthetic & Philosophy

This frontend embraces modern **Neo-Brutalism**:
- **High-Contrast Geometry**: 3px solid black borders (`border-3 border-black`) with zero-radius structural edges.
- **Hard Offset Drop Shadows**: Zero-blur tactile shadows (`shadow-[4px_4px_0px_0px_#000000]`).
- **Tactile Feedback**: Interactive buttons depress into the surface on click (`active:translate-x-1 active:translate-y-1 active:shadow-none`).
- **Vibrant Accent Tokens**:
  - 🟡 Canary Yellow (`#FFE600`): Brand identity, primary CTAs, active pills.
  - 🟢 Neo-Mint (`#22C55E` / `#86EFAC`): Live status, stock indicators, successful SAGA confirmations.
  - 🟣 Electric Lavender (`#A78BFA` / `#DDD6FE`): Microservice tags and category pills.
  - 🔴 Hot Coral (`#FB7185`): Low-stock alerts, administrative portal triggers, danger states.
- **Typography**: Dual pairing of modern geometric sans-serif (`Space Grotesk`) with raw monospaced engineering labels (`JetBrains Mono`).

---

## ⚡ Core Features

1. **Dual-Mode Backend Engine**:
   - **Live Microservices Mode**: In local development, Vite proxies requests directly to the distributed services (`auth:3000`, `catalog:3001`, `orders:3002`, `payments:3003`). Also supports custom tunnel or gateway URLs.
   - **Edge Sandbox Mode**: When running standalone on Cloudflare Pages without an exposed public tunnel, an in-memory/localStorage state engine pre-seeded with all exact products and users executes stateful flows with zero latency.
   - **Diagnostics & Switcher**: Instant switcher modal accessible by clicking the system badge in the navbar.

2. **Catalog & High-Performance Browsing**:
   - Multi-category department filtering (Electronics, Clothing, Home & Kitchen, Accessories).
   - Live real-time search with keyboard shortcut trigger (`/` or `Ctrl+K`).
   - Price sorting (Ascending, Descending, Alphabetical) and In-Stock toggle.
   - Quick-View modal with multi-angle photography and stock counters.

3. **Persistent Cart & Promo Engine**:
   - Slide-over neo-brutalist cart drawer with item quantity adjusters and removal actions.
   - Voucher code validation: enter `NEO10` or `MICROMART` for an instant 15% discount.
   - Automatic local storage synchronization.

4. **SAGA Distributed Order Consensus & Checkout**:
   - Simulated Stripe checkout using test tokens (`tok_visa`).
   - 15-minute SAGA reservation lock countdown timer matching the backend order expiration worker.
   - Live order tracking and cancellation capabilities in the Orders audit log.

5. **JWT Authentication & Administrative Console**:
   - Full user signup & signin flow with JWT token storage.
   - 1-click quick-fill buttons for both Admin (`admin@micromart.com`) and Customer testing.
   - Admin Portal to dispatch new products and categories into the catalog.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite 6 + TypeScript (strict mode)
- **Styling**: Tailwind CSS + custom Neo-Brutalist plugins
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library + `@testing-library/jest-dom`
- **Hosting**: Cloudflare Pages with edge global distribution

---

## 🔌 Backend Compatibility & Microservices Route Map

MicroMart FE is 100% compatible with all routes, schemas, and SAGA choreography across the 4 MicroMart backend services:

| Microservice | Port | Route | Method | Auth / Headers | Payload / Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Auth** | `3000` | `/api/users/signup` | `POST` | Public | Body: `{ email, password, username, firstName?, lastName? }`<br>Response: `201 { user, token }` |
| **Auth** | `3000` | `/api/users/signin` | `POST` | Public | Body: `{ username, password }`<br>Response: `200 { user, token }` |
| **Auth** | `3000` | `/api/users/currentuser` | `GET` | `Bearer <token>` | Response: `200 { currentUser: User \| null }` |
| **Auth** | `3000` | `/api/users/ping` | `GET` | Public | Response: `200 "pong"` |
| **Catalog** | `3001` | `/api/products` | `GET` | Public | Response: `200 Product[]` (populated category) |
| **Catalog** | `3001` | `/api/products/:id` | `GET` | Public | Response: `200 Product` |
| **Catalog** | `3001` | `/api/products` | `POST` | `Bearer <token>` (Admin) | Body: `{ name, price, category, inventory, description, images? }`<br>Response: `201 Product` + publishes `TicketCreated` to NATS |
| **Catalog** | `3001` | `/api/products/:id` | `PUT` | `Bearer <token>` (Admin) | Body: `{ name, price, category, inventory, description, images? }`<br>Response: `200 Product` + publishes `TicketUpdated` to NATS |
| **Catalog** | `3001` | `/api/categories` | `GET` | Public | Response: `200 Category[]` |
| **Catalog** | `3001` | `/api/categories` | `POST` | `Bearer <token>` (Admin) | Body: `{ name, description?, parentCategory? }`<br>Response: `201 Category` |
| **Catalog** | `3001` | `/api/catalog/ping` | `GET` | Public | Response: `200 "pong"` |
| **Orders** | `3002` | `/api/orders` | `POST` | `Bearer <token>` | Body: `{ ticketId }` (ObjectId)<br>Response: `201 Order` (15-min SAGA lock) |
| **Orders** | `3002` | `/api/orders` | `GET` | `Bearer <token>` | Response: `200 Order[]` (user orders with populated ticket) |
| **Orders** | `3002` | `/api/orders/:orderId` | `GET` | `Bearer <token>` | Response: `200 Order` |
| **Orders** | `3002` | `/api/orders/:orderId` | `DELETE` | `Bearer <token>` | Response: `204 No Content` (cancels order & releases ticket) |
| **Payments** | `3003` | `/api/payments` | `POST` | `Bearer <token>` | Body: `{ orderId, token }`<br>Response: `201 { id: paymentId }` |

---

## 💻 Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Run with Live MicroMart Backend
Start the Docker microservices cluster in the backend directory (`MicroMart`):
```bash
cd ../MicroMart
./start-cluster.sh
```
Then start the frontend development server:
```bash
cd ../micromart-fe
npm run dev
```
The frontend will run at `http://localhost:5173` and automatically proxy `/api/*` to the appropriate microservices.

### 3. Run Automated Tests
```bash
npm test
```

### 4. Build for Production
```bash
npm run build
```

### 5. Deploy to Cloudflare Pages
```bash
npx wrangler pages deploy dist --project-name=micromart-fe
```

---

## ⚖️ License
MIT License. Built for MicroMart.

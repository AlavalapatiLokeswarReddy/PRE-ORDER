# PRE-ORDER — Smart Lunch Queue (Eat & Go)

A full-stack student pre-ordering and restaurant kitchen management platform built with **React 19 + TypeScript + Vite + Material UI** on the frontend and **Java Spring Boot + Spring Security (JWT) + Spring Data JPA + MySQL/H2** on the backend.

## Key Features
- **Separate Role-Based Authentication**:
  - **Role Selection (`/choose-role`)**: Clear separation between Student/User and Kitchen Staff portals.
  - **Student Portal (`/student/auth`)**: Student Sign In and Sign Up (`CUSTOMER` role assigned on backend), menu browsing, cart, checkout, and live order tracking.
  - **Kitchen Staff Portal (`/staff/login`)**: Login-only portal for authorized staff (`RESTAURANT` / `CHEF` / `STAFF` roles) with no public staff registration.
- **Role-Isolated Sessions**: Only one role is active in a browser at a time; old cross-role sessions are cleaned up when the app opens.
- **Cart & Commitment Deposit Calculation**:
  - Item total = `Unit Price × Quantity`
  - Commitment deposit = `max(25% of subtotal, ₹50)` (validated server-side with `BigDecimal`; client-submitted prices are never trusted).
- **Explainable Preparation-Time Estimation**:
  - Deterministic backend service (`PreparationTimeEstimationService`) combining critical-path dish preparation time (with 18-minute Phase 1 baseline fallback), batch quantity increment, and active kitchen queue workload.
- **End-to-End Order Lifecycle & Kitchen Dashboard**:
  - `REQUESTED` → `AWAITING_COMMITMENT` → `CONFIRMED` (PAID) → `PREPARATION_STARTED` → `READY` → `CUSTOMER_ARRIVED` → `COMPLETED`, with full `OrderStatusHistory` audit trail.

## Project Structure
- `frontend/` — React 19, TypeScript, Vite, Material UI, React Router, Axios
- `backend/` — Spring Boot 3.2, Spring Security, JWT, Spring Data JPA, MapStruct, MySQL / H2 (`dev` & `test` profiles)
- `start-dev.ps1` — PowerShell launcher for both servers

## Setup & Run Instructions

### 1. Backend (Spring Boot)
Configure MySQL via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) or run with the in-memory H2 `dev` profile:

```powershell
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
Backend runs at `http://localhost:8080`.

### 2. Frontend (Vite + React)
```powershell
cd frontend
npm install
npm run dev
```
The launcher opens the frontend automatically and prints its URL. It uses port 3000 when available or the next free port when needed.

### Local demo accounts
When the backend runs with the `dev` profile, sample accounts are seeded into an in-memory H2 database:

- Student: `customer` / `password123`
- Kitchen staff: `chef` / `password123`

The dev database is in memory, so demo users and new sign-ups are cleared when the backend restarts. The launcher waits for the backend API to finish starting before it starts the frontend. It uses ports 8080 and 3000 when available and automatically selects the next free ports when older app windows are using them; open the exact frontend URL printed by the launcher.

Student and kitchen sign-in use the account **username** and password. Student sign-up asks only for a username and password. Newly registered students are signed in directly from the registration response.

The menu uses real food photos for matching dish types and a general food photo for other dishes. The stock photos are served from Unsplash, so they require an internet connection; existing restaurant-provided `imageUrl` values take priority.

## Production Deployment

The frontend and backend are separate deployables. Deploy `frontend/` to Vercel or Netlify with build command `npm run build` and output directory `dist`. Set `VITE_API_BASE_URL` to the deployed backend origin (for example, `https://api.example.com`). SPA fallback rules are included for both hosts.

Deploy `backend/` to a Java 17 host with a MySQL database and set `SPRING_PROFILES_ACTIVE=prod`. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGIN_PATTERNS`; set the CORS value to the exact deployed frontend origin(s), separated by commas. The host-provided `PORT` is supported. Demo users and menu data are seeded only in `dev` and `test` profiles; production must create real data and credentials.

**Payment limitation:** The demo payment adapter always succeeds only in `dev` and `test`. In the `prod` profile payment attempts are rejected until a real payment gateway adapter and credentials are added. The current project is suitable for UI/API preview deployment, but should not be used to collect customer payments or process live orders yet. Notifications currently log to the server console and also need a real delivery provider for production.

### 3. Run Tests & Build
```powershell
# Backend tests
mvn -f backend/pom.xml test

# Frontend TypeScript check & production build
npm --prefix frontend run build
```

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

The menu includes vegetarian/non-vegetarian labels and filters. The photographed menu items added from the restaurant menu are seeded with matching food-category serving suggestions from Unsplash. These are illustrative stock photos, not photos taken at the restaurant; they require an internet connection. Restaurant-provided `imageUrl` values take priority.

**Image credits:** Egg biryani: Thamizhpparithi Maari, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:An_Egg_Biryani.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Prawn biryani: Abhinaba Basu, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Prawn_Biryani,_Hyderabad.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Mutton biryani: YashodhanDixit, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:MUTTON_BIRYANI.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Other catalog photos are from Unsplash and are illustrative serving suggestions.

## Production Deployment

The frontend and backend are separate deployables. Deploy `frontend/` to Vercel or Netlify with build command `npm run build` and output directory `dist`. Set `VITE_API_BASE_URL` to the deployed backend origin (for example, `https://api.example.com`). SPA fallback rules are included for both hosts.

The repository includes a Render Blueprint and Dockerfile for the Java 17 API. To deploy it, create a free MySQL-compatible TiDB Cloud Starter database, then create a Blueprint from this GitHub repository in Render. In the Blueprint's environment prompts, provide the JDBC URL, database username/password, and the initial kitchen password. For TiDB Cloud Starter, the JDBC URL should use port `4000` and TLS verification, for example `jdbc:mysql://HOST:4000/DATABASE?sslMode=VERIFY_IDENTITY`. Render generates the JWT secret, seeds the demo restaurant/menu on first startup, and limits CORS to the deployed Vercel origin. The bootstrap only creates the kitchen account if the chosen username is not already present.

After Render reports the API healthy, copy its `onrender.com` origin into the Vercel project's `VITE_API_BASE_URL` environment variable and redeploy the frontend. Check the API at `<backend-origin>/health`; it should return `{"status":"ok"}`. The free Render service sleeps after inactivity and may take about a minute to wake. TiDB Starter includes a free usage quota; once exhausted, new DB connections are denied until the quota resets or is increased.

The bootstrap kitchen username defaults to `chef`; set its password as a Render secret during deployment. Students create accounts with username and password. The production profile does not create a public demo student or admin account.

**Payment mode:** Payments are demo-only in every profile. Confirming the commitment marks the demo order as paid so order tracking can be tested, but no payment provider is contacted and no money is charged or transferred. The interface labels this clearly and does not ask users for card, UPI, or bank details. Configure a real payment gateway and its verified webhooks before accepting live payments. Notifications currently log to the server console and also need a real delivery provider for production.

### 3. Run Tests & Build
```powershell
# Backend tests
mvn -f backend/pom.xml test

# Frontend TypeScript check & production build
npm --prefix frontend run build
```

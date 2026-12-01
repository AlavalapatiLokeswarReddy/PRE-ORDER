# PRE-ORDER — Smart Lunch Queue (Eat & Go)

A full-stack student pre-ordering and restaurant kitchen management platform built with **React 19 + TypeScript + Vite + Material UI** on the frontend and **Java Spring Boot + Spring Security (JWT) + Spring Data JPA + MySQL/H2** on the backend.

## Key Features
- **Separate Role-Based Authentication**:
  - **Role Selection (`/choose-role`)**: Clear separation between Student/User and Kitchen Staff portals.
  - **Student Portal (`/student/auth`)**: Student Sign In and Sign Up (`CUSTOMER` role assigned on backend), menu browsing, cart, checkout, and live order tracking.
  - **Kitchen Staff Portal (`/staff/login`)**: Login-only portal for authorized staff (`RESTAURANT` / `CHEF` / `STAFF` roles) with no public staff registration.
  - **Independent Sessions**: Student and staff JWT sessions are stored separately so switching portals does not overwrite active sessions.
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
Frontend runs at `http://localhost:3000`.

### 3. Run Tests & Build
```powershell
# Backend tests
mvn -f backend/pom.xml test

# Frontend TypeScript check & production build
npm --prefix frontend run build
```

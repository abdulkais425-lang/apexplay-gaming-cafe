# ApexPlay Gaming Café Management Operating System 🎮

An original, modern, full-featured **Gaming Café Management System & POS** designed specifically for gaming lounges, esports arenas, and console cafés in India.

Built with **Node.js, Express, SQLite 3 (Wasm engine with ACID transactions), WebSockets, React, Vite, and Tailwind CSS**.

---

## 🌟 Key Features & Functional Modules

### 1. Main Live Dashboard
- **Real-Time KPIs**: Today's total revenue, gaming charges, F&B snack sales, active sessions, available stations, occupied stations, reserved stations, expenses, and estimated daily profit.
- **Station Grid**: Color-coded status cards (Available - Green, Playing - Red, Reserved - Amber, Paused - Yellow, Billing Required - Cyan).
- **Live Timers**: Server-authoritative millisecond-precision timers updating every second without page reloads.
- **Quick Action Bar**: Start Session, Pause, Resume, Stop & Bill, Transfer Station, +Snacks, QR Code.

### 2. Gaming Station Management
- Supports **PlayStation 5, PlayStation 4, Xbox Series X, Gaming PC rigs (RTX 4080/4070), Racing Simulators (Logitech G29 / Fanatec DD), VR Gaming Zones (Meta Quest 3), English Pool & Tournament Snooker**.
- Individual hourly rates, maximum player limits, accessory tracking, and hardware health notes.

### 3. Server-Authoritative Timer & Billing Engine
- Accurate timestamps generated on the server; completely immune to browser refreshes or device restarts.
- Configurable **Pause-Excluded Billing** (pauses are not charged) or **Pause-Billable**.
- Minimum session duration rules (15 mins) and interval rounding (1 min, 5 mins).
- Player count multiplier for couch co-op / party games.
- Station collision prevention (prevents staff from double-booking occupied stations).

### 4. Billing, POS & Invoicing
- **Indian GST Compliance**: Configurable GSTIN (`29AABCU9603R1ZX`), 18% GST (9% CGST + 9% SGST), tax-exclusive or tax-inclusive pricing.
- **Thermal Receipt Printing**: Formatted for **58mm and 80mm ESC/POS thermal printers** with barcode/QR code, business address, and duplicate copy labels.
- **WhatsApp Share**: Direct click-to-send invoice link (`https://wa.me/?text=...`).
- **Payment Methods**: UPI / QR, Cash, Debit Card, Credit Card, Gaming Wallet, and **Split Payments** (e.g. ₹100 Cash + ₹218.60 UPI).
- **Refund Authorization**: Requires reason, logs transaction reversal, and records audit trail.

### 5. Customer CRM & Memberships
- Complete customer profiles with mobile numbers, lifetime spend, gaming hours, and VIP badges.
- **Hour Packages**: Silver 10h Pass, Gold 25h Pro, Platinum 50h VIP.
- **Gaming Wallet**: Pre-deposit balance with automatic POS balance deduction.

### 6. Food, Beverage & Inventory Management
- Real-time stock counts for cold drinks (Red Bull, Monster, Thums Up, Dew), snacks (Lays, Doritos), hot food (Maggi, Fries), and gaming accessories (thumb grips, cables).
- Direct "+Snacks" button on active sessions with automatic inventory deduction.
- Low stock threshold alerts and stock adjustment audit logs (Purchase In, Adjustment, Damaged).

### 7. Reservations & Booking System
- Advance station reservation manager with date, time slot, player count, and deposit tracking.
- Automatic conflict check preventing overlapping reservations.
- **1-Click Convert to Live Session**: Moves booking into an active gaming session instantly.

### 8. Esports Tournament Management
- Tournament creator for EA SPORTS FC 24, Tekken 8, Mortal Kombat 1, Valorant LAN.
- Automatic **Single-Elimination Knockout Bracket Generator**.
- Match score recorder with instant winner advancement and celebration confetti.
- Player entry fee tracking (recorded as income) and prize pool payouts (recorded as expense).

### 9. Staff Management & Cash Register (RBAC)
- 3 Roles: **Owner** (Full access, refunds, financials), **Admin / Manager** (Stations, billing, inventory), **Staff / Cashier** (Timers, POS, snacks).
- **4-Digit Quick PIN Switch**: Switch cashier in 1 second (`1111`, `2222`, `3333`).
- **Daily Shift Cash Closing**: Expected closing cash calculation (`Opening + Cash In - Cash Out`) vs actual counted cash with variance reporting.

### 10. Customer Live QR Tracking Portal
- Unique QR code generated for each active session (`/live/:qrToken`).
- Customers scan with their smartphone to view live elapsed time, estimated bill, and a self-service refreshment order menu.
- Staff receives live sound & notification alerts to approve or reject customer snack requests.

---

## 🚀 Quick Start Guide

### Prerequisites
Node.js (v18+ or v20+) installed on the machine.

### Method 1: 1-Click Launch (Recommended for Windows)
Double-click or run:
```powershell
.\start.ps1
```
This automatically starts the backend server on `http://localhost:5000` and opens the dashboard in your default browser.

### Method 2: Manual Start
```bash
# 1. Install dependencies (root and client)
npm install
cd client && npm install && npm run build && cd ..

# 2. Run backend server (serves API, WebSockets, and client bundle)
npm start
```

Visit: **http://localhost:5000**

---

## 🔑 Pre-Seeded Demo Accounts & PINs

| Role | Name | Email | Quick PIN | Access Level |
|---|---|---|---|---|
| **Owner** | Vikram Malhotra | `owner@apexplay.in` | `1111` | Full System, Financials, Settings, Refunds |
| **Manager** | Rahul Sharma | `manager@apexplay.in` | `2222` | Operations, Stations, Shift Closing, Stock |
| **Cashier** | Ananya Roy | `cashier@apexplay.in` | `3333` | Timers, Snack Orders, POS Billing |

---

## 🧪 Acceptance Tests Verification

To execute the automated test suite verifying all 8 benchmark criteria:
```bash
npm test
```

### Verified Benchmark Scenario:
- **Station**: PS5 Station 01 @ ₹120/hr
- **Duration**: 1 hour 30 minutes (90 minutes) -> **₹180.00**
- **F&B Items**: 2 Cold Drinks (₹80.00) + 1 Snack (₹30.00) -> **₹110.00**
- **Gross Subtotal**: ₹290.00
- **Discount**: -₹20.00 -> **₹270.00 before tax**
- **GST (18% Exclusive)**: CGST (₹24.30) + SGST (₹24.30) -> **Total: ₹318.60**
- **Split Payment**: ₹118.60 Cash + ₹200.00 UPI = **₹318.60 (Zero Balance Due)**

---

## 💾 Database & Backup Instructions

- **Database File**: `data/apexplay.sqlite`
- **Engine**: SQLite 3 (pure WebAssembly engine, zero C++ compiler requirements on Windows).
- **Hot Backup**: To create an instant backup of the entire gaming café database:
  ```powershell
  Copy-Item data/apexplay.sqlite ("data/backup_apexplay_" + (Get-Date -Format "yyyyMMdd_HHmmss") + ".sqlite")
  ```
- **Restore**: Simply overwrite `data/apexplay.sqlite` with any backup copy and restart the server.

# Administrator & Staff Training Manual

**Project**: L'Artisan 3D Atelier Cafe Commerce Platform  
**Target Audience**: Cafe Owner, General Manager, Head Barista, Floor Staff  
**Document Version**: 1.0.0  

---

## 1. Overview of the Platform

The L'Artisan digital platform empowers the cafe owner and floor staff to manage everyday operations without writing or modifying source code. The back-office portal is accessible on desktop, tablet, and mobile devices at:
`/admin`

---

## 2. Access & Authentication

1. Navigate to `/admin` in your web browser.
2. Enter your assigned administrator passphrase (Default seed credential: `Admin@123456`).
3. Upon authentication, you will access the five real-time command centers:
   - **Live Orders (Kitchen Display Board)**
   - **Menu & 3D Products Catalog**
   - **Table Bookings & Reservations**
   - **Sales & Operations Analytics**
   - **Store Information & Operating Hours**

---

## 3. Managing Live Orders (Kitchen Display Board)

The **Live Orders** board functions as a real-time Kanban queue divided into three operational columns:

### Column 1: Placed / Queued
- Represents orders that have successfully cleared customer payment verification (Razorpay sandbox / production webhook).
- Staff can inspect customer name, phone number, order type (`TAKEAWAY` vs `DINE_IN`), table number, and any barista notes.
- **Action**: When the barista begins pulling shots, click **"Start Brewing (Move to Prep)"**. The order transitions to `PREPARING` and the customer's live tracker updates instantly.

### Column 2: Brewing & Steaming
- Represents orders actively being prepared.
- **Action**: Once the drink is poured and the pastry is plated/packaged, click **"Mark Ready for Guest"**. The order transitions to `READY`.

### Column 3: Ready for Guest
- Displays completed items ready at the pickup bar or for table service.
- **Action**: Once handed over to the guest, click **"Complete Order (Picked Up)"**. The ticket is archived to `COMPLETED` and reflected in sales analytics.

---

## 4. Menu & Product Catalog Management

### 4.1 Toggling Stock Availability
When an ingredient or roast is temporarily depleted:
1. Navigate to the **Menu & 3D Products** tab.
2. Locate the item (e.g. *Golden Almond Croissant*).
3. Click the status button to switch from **IN STOCK** to **OUT OF STOCK**.
4. The item is immediately marked unavailable on the public menu, and the backend prevents customers from adding it to checkout.

### 4.2 Updating Product Prices
1. Click the **Edit (Pencil)** icon next to any product.
2. Enter the new base price in INR (e.g. `280`).
3. Click **Save Price**. The public menu and server pricing calculation engine immediately reflect the updated price.

### 4.3 3D WebGL Model Indicators
- Items marked with the green **Interactive 3D** pill have 3D WebGL assets linked (e.g. `/models/coffee-cup.glb`).
- Customers can rotate, zoom, and inspect these items in 360-degree 3D view.

---

## 5. Table Reservations Management

1. Navigate to the **Table Bookings** tab.
2. View incoming guest reservations with date, time slot, guest party size, and special requests (e.g. "Anniversary window booth").
3. Click **"Confirm Booking"** or **"Cancel"**.
4. The system automatically enforces the maximum seating capacity per slot configured in Business Settings, preventing overbooking race conditions.

---

## 6. Business Information & Operational Hours

Under the **Store & Hours** tab, the owner can update:
- **Cafe Brand Name & Slogan**
- **Operating Hours** (Opening and closing times displayed in footer and checkout)
- **Max Guests Per Slot** (Limits concurrent table reservations)
- **Tax Rate (% GST)** (Used in authoritative server-side order calculation)

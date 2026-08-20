# 💊 MedAsist - Real-Time Indian Medication SMS Reminder System (MSG91 Integration)

MedAsist is a React + Express + MongoDB web application equipped with automated, DLT-compliant SMS medication reminders for patients across India (`+91`).

---

## 🌟 MSG91 Architecture Overview

```text
React Frontend (MedicationRemindersScreen.jsx)
       │
       ▼ (HTTP POST /api/notifications/send-sms or MongoDB Cron Scheduler)
Node.js / Express Backend (Asia/Kolkata Timezone)
       │
       ▼ (Official MSG91 Flow v5 API: POST https://control.msg91.com/api/v5/flow/)
MSG91 Enterprise SMS Gateway (TRAI DLT Compliant)
       │
       ▼ (Indian Telecom Operator Network)
📱 Patient's Indian Mobile Phone (+91)
```

---

## ⚙️ Step-by-Step MSG91 Configuration Guide

### 1. Create an MSG91 Account & Get Auth Key
1. Register or log in to your **MSG91 Dashboard**: [https://control.msg91.com](https://control.msg91.com).
2. Go to **Settings -> API Keys**.
3. Copy your **Auth Key** (e.g. `392817XXXXXXXXXX`).

### 2. Configure Sender ID (Header)
1. Go to **SMS -> Sender IDs** in MSG91 Console.
2. Request a 6-character Transactional Sender ID (e.g. `MEDAST`).
3. Note: Ensure your Sender ID is approved under your entity's DLT registration.

### 3. Register DLT Template & Obtain Template ID
1. In your **TRAI DLT Portal** (DLT DLT India - Jio/Airtel/SmartPing/BSNL), create a Transactional SMS template:
   ```text
   MedAsist Medicine Reminder

   Hello {#var#},
   It is time to take your medicine.

   Medicine: {#var#}
   Dosage: {#var#}
   Instructions: {#var#}

   Please follow your doctor's prescription.
   ```
2. Approve the template in your DLT portal and link it in **MSG91 -> Templates**.
3. Copy your approved **MSG91 Template ID** (e.g. `658a1234567890abcdef`).

### 4. Configure `server/.env`
Add your credentials to [server/.env](file:///d:/MedAsist/server/.env):

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
PORT=5000
MAKE_WEBHOOK_URL=https://hook.us2.make.com/your_webhook_id
GEMINI_API_KEY=

# MSG91 SMS Gateway Configuration (India DLT Compliant)
MSG91_AUTH_KEY=your_msg91_auth_key_here
MSG91_SENDER_ID=MEDAST
MSG91_TEMPLATE_ID=your_msg91_dlt_template_id_here
```

---

## 🚀 How to Run & Test

### 1. Start the Backend Server
```bash
cd server
npm start
```
*Expected log:* `🚀 Server running on http://127.0.0.1:5000`

### 2. Start the Frontend Application
```bash
cd client
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Testing Commands (cURL)

### A. Test Safe SMS Diagnostic Endpoint
```bash
curl -X GET "http://localhost:5000/api/notifications/sms-status"
```
*Response:*
```json
{
  "configured": true,
  "provider": "MSG91 SMS Gateway (India DLT Compliant)",
  "hasAuthKey": true,
  "hasSenderId": true,
  "hasTemplateId": true,
  "maskedSenderId": "ME****",
  "maskedTemplateId": "658****ef",
  "status": "MSG91 SMS Gateway configured cleanly"
}
```

### B. Test Direct Medication SMS Dispatch
```bash
curl -X POST "http://localhost:5000/api/notifications/send-sms" \
-H "Content-Type: application/json" \
-d '{
  "phoneNumber": "+918667524331",
  "patientName": "Janagan",
  "medicineName": "Paracetamol",
  "dosage": "500mg",
  "instructions": "Take after food"
}'
```

---

## ⏰ Automated Medicine Reminders & Duplicate Protection

1. **Asia/Kolkata Scheduler**:
   - Background `node-cron` evaluates active reminders every minute in Indian Standard Time (`Asia/Kolkata`).
2. **Database Persistence**:
   - Reminders are stored in MongoDB Atlas (`Reminder` model).
3. **Duplicate Prevention**:
   - When a reminder matches the current minute (e.g. `08:00 AM`), the scheduler checks `lastSentAt`.
   - If `lastSentAt` was updated within the last 2 minutes, duplicate dispatch is automatically blocked.
   - Upon successful MSG91 delivery, `reminder.lastSentAt` is atomically set to `new Date()`.

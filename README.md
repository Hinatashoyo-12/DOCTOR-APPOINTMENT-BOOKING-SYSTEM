# CareSync | Full Stack Doctor Appointment Booking System (MERN)

CareSync is a production-ready, full-stack medical consulting and appointment scheduling portal built using the MERN stack (**MongoDB, Express, React, Node**), featuring integrated payment simulation, role-based navigation tabs, and schedule timing collision controls.

---

## Technical Stack

* **Frontend:** React.js, Tailwind CSS, Axios, React Hook Form, React Router, React Toastify, Chart.js
* **Backend:** Node.js, Express.js, JWT, Bcrypt, Multer (local image uploads), Razorpay SDK
* **Database:** MongoDB (Atlas / Local Mongoose Connection)

---

## Detailed Database Connection Guide

The backend connects to MongoDB using Mongoose. The database connection URI is managed via the environment configuration file: `backend/.env`.

### Option A: Connecting to Local MongoDB (Default)
If you have MongoDB Community Server installed locally:
1. Start your local MongoDB service (e.g. `mongod`).
2. Open `backend/.env` and verify the `MONGO_URI` is set to:
   ```text
   MONGO_URI=mongodb://127.0.0.1:27017/doctor_booking
   ```
3. The app will automatically connect and create the `doctor_booking` database.

### Option B: Connecting to MongoDB Atlas (Cloud)
If you want to host your database in the cloud:
1. Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new Database Cluster and add a database user with access permissions.
3. In **Network Access**, whitelist your IP address or add `0.0.0.0/0` (all IPs) for testing.
4. Click **Connect** on your Cluster dashboard and choose **Connect your application (Drivers)**.
5. Copy the connection string. It will look like this:
   ```text
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   ```
6. Open `backend/.env` and replace `MONGO_URI` with your connection string (replace `<username>` and `<password>` with your database user credentials):
   ```text
   MONGO_URI=mongodb+srv://myDbUser:mySecretPassword123@cluster0.abcde.mongodb.net/doctor_booking?retryWrites=true&w=majority
   ```

---

## Quick Installation & Setup

We have configured a root-level script coordinator to make installing and running the application seamless.

### 1. Install All Dependencies
Run this single command at the root directory to recursively install packages for the root, backend, and frontend:
```bash
npm run install-all
```

### 2. Seed the Database
To populate the database with pre-configured doctor profiles, reviews, patient accounts, and transaction logs, run:
```bash
npm run seed
```

### 3. Run the MERN Stack
Launch both the Express backend server (on Port `5000`) and Vite React frontend development server (on Port `5173`) concurrently:
```bash
npm run dev
```

---

## Seeding Login Credentials

The `npm run seed` command populates the database with these pre-configured login details for testing:

### 1. Administrator Role
* **Email:** `admin@example.com`
* **Password:** `admin123`
* *Functions:* Register/edit/deactivate doctors, block/unblock patients, view bookings, analyze earnings.

### 2. Patient Role
* **Email:** `patient@example.com`
* **Password:** `patient123`
* *Functions:* Search doctors, book available slots, pay consultation fees (simulated), write reviews.

### 3. Doctor Roles
* **Cardiology:** `sarah@example.com` (Password: `doctor123`)
* **Dermatology:** `robert@example.com` (Password: `doctor123`)
* **Pediatrics:** `emily@example.com` (Password: `doctor123`)
* *Functions:* Accept/complete/reject appointments, set custom available days/hours, inspect revenue charts.

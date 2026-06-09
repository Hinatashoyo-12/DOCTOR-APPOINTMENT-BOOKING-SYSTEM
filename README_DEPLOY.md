# Deployment Guide: Make Your Website Public

This guide details how to make your Doctor Appointment Booking System public so anyone can access it, including database whitelisting and production hosting.

---

## 1. Whitelisting Your IP in MongoDB Atlas (Crucial for remote DB connection)
The connection test failed because your current network's IP address isn't authorized in your MongoDB Atlas cluster.
1. Log in to the [MongoDB Atlas Dashboard](https://cloud.mongodb.com/).
2. Select your project.
3. In the left sidebar under **Security**, click on **Network Access**.
4. Click the **Add IP Address** button.
5. Choose one of the following:
   - **Add Current IP Address**: This will whitelist your current machine's network. Note: If you change Wi-Fi networks or have a dynamic IP, you will need to add it again.
   - **Allow Access from Anywhere** (adds `0.0.0.0/0`): Recommended for production deployments (e.g. Render/Vercel) since cloud hosting IPs change dynamically.
6. Click **Confirm**. Wait 1–2 minutes for the status to become *Active*.

---

## 2. Option A: Make It Public Instantly from Your Local Machine
If you want to demo or share your website right now without setting up hosting accounts:
We can expose your local port `5000` (backend) and `5173` (frontend) to the public web using a tunnel like `localtunnel` or `ngrok`.

### Step 1: Install localtunnel globally
Open your terminal and run:
```bash
npm install -g localtunnel
```

### Step 2: Start the Backend and Frontend locally
In your project directory, run:
```bash
npm run dev
```
*(This starts the backend on port `5000` and the frontend on port `5173`)*.

### Step 3: Tunnel the backend API in a new terminal window
In a new terminal window, expose the backend server:
```bash
lt --port 5000
```
This will print a public URL like `https://funny-camels-run.localtunnel.me`. Copy this URL!

### Step 4: Tunnel the frontend in another terminal window
In another terminal window, expose the frontend:
```bash
lt --port 5173
```
This will print a second public URL. Share this second URL with anyone to show them your website!

---

## 3. Option B: Complete Production Cloud Deployment (Vercel + Render)

### Deploping the Backend on Render
1. Push your code to a GitHub repository.
2. Sign up on [Render.com](https://render.com/) and click **New** -> **Web Service**.
3. Connect your GitHub repository.
4. Select `Node` as the environment, set the root directory to `backend`, and use:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Go to **Environment** in the Render settings dashboard and add the environment variables from your `backend/.env`:
   - `MONGO_URI`: `mongodb+srv://SahilAttri:db_Sahil_1589@cluster0.6lyv6cy.mongodb.net/?appName=Cluster0`
   - `JWT_SECRET`: `supersecretjwtkeyfordoctorbookingapp12345`
   - `PORT`: `10000` (Render handles this automatically)
6. Once deployed, copy your Render web service URL (e.g., `https://doctor-booking-backend.onrender.com`).

### Deploying the Frontend on Vercel
1. Sign up on [Vercel.com](https://vercel.com/) and click **Add New** -> **Project**.
2. Connect your GitHub repository.
3. Configure the framework:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Expand **Environment Variables** and add:
   - `VITE_API_URL`: `<your-render-backend-url>/api` (e.g., `https://doctor-booking-backend.onrender.com/api`)
5. Click **Deploy**. Vercel will build your React application and give you a public URL (e.g., `https://doctor-booking-frontend.vercel.app`) that is live for the world!

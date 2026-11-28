# 🚀 How to Host ApexPlay 100% Free

You have **two 100% free ways** to take your Gaming Café software live on the internet so clients and staff can open it anywhere in the world on mobile phones, tablets, or laptops:

---

## ⚡ Method 1: Instant Live Link in 10 Seconds (No Signup, Runs from this PC)

This is the fastest method. You don't need to sign up, configure servers, or enter a credit card.

1. In your project folder, **double-click** `go-live-free.bat`.
2. A green terminal window will open and display:
   ```
   your url is: https://fresh-walrus-42.loca.lt
   ```
3. **That's it!** Copy that link and send it to your clients over WhatsApp or SMS.
   - Anyone in the world on mobile 4G/5G or Wi-Fi can open it!
   - To send clients the station status page, send: `https://fresh-walrus-42.loca.lt/live`
   - To send an active player their live timer: `https://fresh-walrus-42.loca.lt/live/stn_pool_01`
4. **Keep that terminal window open** while you want the link active. When you close the window, the tunnel stops.

---

## ☁️ Method 2: 24/7 Free Cloud Hosting on Render.com (Stays Online Forever)

If you want the link to **stay online 24/7 even when your laptop is turned off or closed**, use **Render.com**. Render offers a 100% free tier for web apps.

### Step 1: Initialize Git and Push to GitHub (One Time)
1. Open PowerShell in your project folder:
   ```powershell
   cd C:\Users\ASUS\.gemini\antigravity\scratch\apexplay-gaming-cafe
   git init
   git add .
   git commit -m "Initial ApexPlay release"
   ```
2. Go to [https://github.com/new](https://github.com/new) and create a free new repository named `apexplay-gaming-cafe`.
3. Push your code to GitHub:
   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/apexplay-gaming-cafe.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy on Render.com (100% Free)
1. Go to [https://render.com](https://render.com) and click **Get Started for Free** (you can sign in with GitHub).
2. Click **New +** and choose **Web Service**.
3. Select your `apexplay-gaming-cafe` repository.
4. Render will automatically read the pre-configured settings:
   - **Name**: `apexplay-gaming-cafe` (or any name you choose)
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: **Free**
5. Click **Create Web Service**.

Within 2 minutes, Render will give you a permanent, secure live URL, for example:
```
https://apexplay-gaming-cafe.onrender.com
```

You and your customers can visit this URL from anywhere in the world on any device!

# JEE Prep Master Tracker (Nov 15 – Jan 20)

A high-focus, distraction-free study roadmap and tracking web application for JEE Main aspirants following the 4-phase master strategy.

## Cloudflare Pages Deployment

### Option 1: Direct Deploy via Wrangler CLI (Fastest)

1. Open a terminal in this project directory:
   ```bash
   cd "C:\Users\Shivansh\.gemini\antigravity\scratch\jee-prep-tracker"
   ```
2. Log in to Cloudflare (one-time browser prompt):
   ```bash
   npx wrangler login
   ```
3. Deploy to Pages:
   ```bash
   npx wrangler pages deploy . --project-name=jee-prep-tracker
   ```
Your app will be live immediately at `https://jee-prep-tracker.pages.dev`!

---

### Option 2: Connect via GitHub (Automatic deployments on push)

1. Create a new repository on [GitHub](https://github.com/new).
2. Push this repo:
   ```bash
   git remote add origin https://github.com/<username>/jee-prep-tracker.git
   git branch -M main
   git push -u origin main
   ```
3. In Cloudflare Dashboard ([dash.cloudflare.com](https://dash.cloudflare.com)):
   - Navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
   - Select your `jee-prep-tracker` repository.
   - Configuration:
     - **Framework preset**: `None`
     - **Build command**: *(leave blank)*
     - **Build output directory**: `.`
   - Click **Save and Deploy**.

# Deployment Guide: Smart School Work & Feedback Portal

This project is a React SPA powered by Vite and TypeScript. It works 100% out of the box using a high-fidelity Client-Side Database Simulator (`localStorage` based) containing seed data. This makes it instantly runnable in any browser environment without server setups.

Follow the instructions below to migrate this project to a production backend on **Supabase** and deploy to **Vercel** or **Netlify**.

---

## 1. Supabase Backend Setup

### Step A: Create a Project
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Select your database region and database password.

### Step B: Run the SQL Schema
1. Inside your Supabase Dashboard, navigate to the **SQL Editor**.
2. Click **New Query** and copy the contents of the database schema file located in [src/db/schema.sql](file:///c:/Users/lenovo/.vscode/smart-school-portal/src/db/schema.sql).
3. Paste the queries and click **Run**. This will generate all tables, enums, check constraints, and Row Level Security (RLS) policies.

### Step C: Create Storage Bucket
1. Navigate to **Storage** in the Supabase Dashboard.
2. Click **New Bucket** and name it `school-attachments`.
3. Set the bucket to **Public** so that students can download PDF/image attachments directly.
4. (Optional) Set up RLS policies on storage to allow only teachers/admins to upload files.

---

## 2. Environment Variables Setup

Create a `.env` file in the root folder of the project (`smart-school-portal/`) containing your Supabase project keys and LLM API keys:

```env
# Supabase Configurations
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here

# AI Service Settings
VITE_AI_PROVIDER=gemini # or 'openai' or 'mock'
VITE_GEMINI_API_KEY=your-gemini-api-key-here
VITE_OPENAI_API_KEY=your-openai-api-key-here
```

---

## 3. Frontend Supabase Connection Template

A template for connecting the React components to your production Supabase client is placed at `src/services/supabase.ts`.

To switch the application from the Simulator Database to the production Supabase database:
1. Open [src/services/db.ts](file:///c:/Users/lenovo/.vscode/smart-school-portal/src/services/db.ts).
2. Swap the localStorage methods with standard Supabase client calls (e.g. `await supabase.from('work_uploads').select('*')`). The database schema is fully aligned with the type interfaces in the code.

---

## 4. Building the Project for Production

Confirm that Node.js is installed on your local machine.

### Run Locally (Development)
```bash
# Navigate to the project folder
cd smart-school-portal

# Start the dev server
npm run dev
```

### Build for Production
To bundle all assets and compile TypeScript:
```bash
# Build command
npm run build
```
This compiles assets into the `dist/` directory, ready to be hosted static on Netlify, Vercel, or AWS S3.

---

## 5. Hosting Deployments

### Option A: Vercel CLI (Recommended)
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in the project root.
3. Link your project and add your environment variables during setup.

### Option B: Netlify CLI
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run `netlify deploy --prod` and select target build folder `dist/`.

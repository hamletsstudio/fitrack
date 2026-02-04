# Health Tracker PWA

A progressive web app for tracking your health: food/calories, exercise, weight, mood, and semiglutide injections.

## Features

- **Food Tracking** - Search foods via Open Food Facts API + custom foods
- **Exercise Tracking** - Log workouts with preset and custom types
- **Weight Tracking** - Log weight with trend charts
- **Mood Tracking** - Daily mood logging with history
- **Medication Tracking** - Semiglutide injection tracking with site rotation reminders
- **Push Notifications** - Reminders for injections and daily logging
- **PWA** - Install on mobile, works offline

## Setup

### 1. Install Node.js

If you don't have Node.js installed, install it via Homebrew:

```bash
brew install node
```

Or download from [nodejs.org](https://nodejs.org/)

### 2. Install Dependencies

```bash
cd health-tracker
npm install
```

### 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Once the project is ready, go to **SQL Editor** in the sidebar
4. Copy the contents of `supabase/schema.sql` and paste it into the SQL Editor
5. Click **Run** to create all the tables

### 4. Configure Environment Variables

1. In your Supabase project, go to **Settings** > **API**
2. Copy the **Project URL** and **anon public** key
3. Create a `.env` file in the project root:

```bash
cp .env.example .env
```

4. Edit `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in the Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

### Deploy to Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and import your repository
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables in Site settings > Environment variables
6. Deploy

## PWA Installation

Once deployed, you can install the app on your phone:

- **iOS**: Open in Safari, tap Share > Add to Home Screen
- **Android**: Open in Chrome, tap the menu > Add to Home Screen

## Tech Stack

- React 18 + TypeScript
- Vite + PWA plugin
- Tailwind CSS
- Supabase (auth + database)
- Recharts
- date-fns
- Lucide React icons

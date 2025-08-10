# Supabase Configuration Setup

## Step 1: Create .env.local file
Create a `.env.local` file in the root of your project with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...your-anon-key
```

## Step 2: Get your Supabase credentials
1. Go to https://supabase.com/dashboard
2. Select your project (or create a new one)
3. Go to Settings > API
4. Copy the Project URL and anon/public key

## Step 3: Database Schema
We'll create a table called `api_keys` with the following structure:

```sql
CREATE TABLE api_keys (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  api_key VARCHAR(255) NOT NULL UNIQUE,
  permissions VARCHAR(50) NOT NULL DEFAULT 'read',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Step 4: Row Level Security (RLS)
Enable RLS and create policies for secure access to the api_keys table. 
-- API Keys Table Creation Script for Supabase
-- Run this script in your Supabase SQL editor

-- Create the api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  api_key VARCHAR(255) NOT NULL UNIQUE,
  permissions VARCHAR(50) NOT NULL DEFAULT 'read' CHECK (permissions IN ('read', 'write', 'admin')),
  monthly_limit INTEGER NOT NULL DEFAULT 1000 CHECK (monthly_limit > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_api_keys_api_key ON api_keys(api_key);
CREATE INDEX IF NOT EXISTS idx_api_keys_created_at ON api_keys(created_at);
CREATE INDEX IF NOT EXISTS idx_api_keys_permissions ON api_keys(permissions);
CREATE INDEX IF NOT EXISTS idx_api_keys_monthly_limit ON api_keys(monthly_limit);

-- Enable Row Level Security (RLS)
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Allow all operations for service role (this is what we use for server-side operations)
CREATE POLICY "Enable all operations for service role" ON api_keys
  FOR ALL USING (auth.role() = 'service_role');

-- Allow all operations for authenticated users
CREATE POLICY "Enable all operations for authenticated users" ON api_keys
  FOR ALL USING (auth.role() = 'authenticated');

-- Allow all operations for anon users (for public API access)
-- Note: In production, you might want to restrict this to read-only
CREATE POLICY "Enable all operations for anon users" ON api_keys
  FOR ALL USING (true);

-- Insert some sample data (optional)
INSERT INTO api_keys (name, description, api_key, permissions, monthly_limit) VALUES
  ('Development Key', 'API key for development environment', 'dev_ak_1234567890abcdef', 'read', 1000),
  ('Production Key', 'API key for production deployment', 'admin_ak_fedcba0987654321', 'admin', 5000)
ON CONFLICT (api_key) DO NOTHING;

-- Create a function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update updated_at
CREATE TRIGGER update_api_keys_updated_at
    BEFORE UPDATE ON api_keys
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 
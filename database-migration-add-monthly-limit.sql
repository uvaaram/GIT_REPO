-- Migration script to add monthly_limit column to api_keys table
-- Run this script in your Supabase SQL editor

-- Add the monthly_limit column to the existing api_keys table
ALTER TABLE api_keys 
ADD COLUMN IF NOT EXISTS monthly_limit INTEGER NOT NULL DEFAULT 1000;

-- Add a check constraint to ensure monthly_limit is positive
ALTER TABLE api_keys 
ADD CONSTRAINT check_monthly_limit_positive 
CHECK (monthly_limit > 0);

-- Create an index for the monthly_limit column for better query performance
CREATE INDEX IF NOT EXISTS idx_api_keys_monthly_limit ON api_keys(monthly_limit);

-- Update existing records to have a default monthly limit if they don't have one
UPDATE api_keys 
SET monthly_limit = 1000 
WHERE monthly_limit IS NULL;

-- Add a comment to document the column
COMMENT ON COLUMN api_keys.monthly_limit IS 'Monthly usage limit for this API key';

-- Optional: View the updated table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'api_keys' 
ORDER BY ordinal_position; 
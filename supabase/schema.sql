-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (managed by Supabase Auth, but we'll add role column)
ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'staff';

-- Clients table with user_id for multi-tenancy
CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  cuit TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Unique constraint per user (same CUIT can exist for different users)
  UNIQUE(user_id, cuit)
);

-- Processed files table (already has user_id)
CREATE TABLE IF NOT EXISTS processed_files (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  bank TEXT NOT NULL,
  validation_status TEXT CHECK (validation_status IN ('valid', 'error')),
  file_data JSONB, -- Store extracted data
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity log table
CREATE TABLE IF NOT EXISTS activity_log (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user_email TEXT,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  validation_status TEXT CHECK (validation_status IN ('valid', 'error')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_processed_files_client_id ON processed_files(client_id);
CREATE INDEX IF NOT EXISTS idx_processed_files_user_id ON processed_files(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_client_id ON activity_log(client_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

-- Row Level Security (RLS) policies
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE processed_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can manage clients" ON clients;
DROP POLICY IF EXISTS "Admins can view all files" ON processed_files;
DROP POLICY IF EXISTS "Admins can view all activity" ON activity_log;
DROP POLICY IF EXISTS "Staff can view assigned clients" ON clients;
DROP POLICY IF EXISTS "Staff can view own files" ON processed_files;
DROP POLICY IF EXISTS "Staff can insert own files" ON processed_files;
DROP POLICY IF EXISTS "Staff can view own activity" ON activity_log;
DROP POLICY IF EXISTS "Staff can insert own activity" ON activity_log;

-- Multi-tenancy policies for clients
-- Users can only SELECT their own clients
CREATE POLICY "Users can view own clients" ON clients
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can only INSERT clients with their own user_id
CREATE POLICY "Users can insert own clients" ON clients
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can only UPDATE their own clients
CREATE POLICY "Users can update own clients" ON clients
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can only DELETE their own clients
CREATE POLICY "Users can delete own clients" ON clients
  FOR DELETE
  USING (user_id = auth.uid());

-- Admin override: Admins can see all clients
CREATE POLICY "Admins can manage all clients" ON clients
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@contaflow.com'
    )
  );

-- Multi-tenancy policies for processed_files
-- Users can only SELECT their own files
CREATE POLICY "Users can view own files" ON processed_files
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can only INSERT files with their own user_id
CREATE POLICY "Users can insert own files" ON processed_files
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admin override: Admins can see all files
CREATE POLICY "Admins can view all files" ON processed_files
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@contaflow.com'
    )
  );

-- Multi-tenancy policies for activity_log
-- Users can only SELECT their own activity
CREATE POLICY "Users can view own activity" ON activity_log
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can only INSERT activity with their own user_id
CREATE POLICY "Users can insert own activity" ON activity_log
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admin override: Admins can see all activity
CREATE POLICY "Admins can view all activity" ON activity_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@contaflow.com'
    )
  );

-- Migration: Add user_id to existing clients (if any)
-- This will set user_id to NULL for existing records, which should be handled manually
-- For new installations, this won't affect anything
DO $$
BEGIN
  -- Only add column if it doesn't exist (for existing installations)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'clients' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE clients ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    -- For existing records without user_id, you'll need to assign them manually
    -- Or delete them if they're orphaned
  END IF;
END $$;

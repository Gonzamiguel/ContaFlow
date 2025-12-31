-- Migration Script: Add Multi-Tenancy Support
-- Run this script in Supabase SQL Editor if you already have data

-- Step 1: Add user_id column to clients if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'clients' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE clients ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Step 2: For existing clients, you need to assign them to a user
-- Option A: Assign all existing clients to admin (if you have admin user)
-- UPDATE clients SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@contaflow.com' LIMIT 1) WHERE user_id IS NULL;

-- Option B: Delete orphaned clients (if they shouldn't exist)
-- DELETE FROM clients WHERE user_id IS NULL;

-- Step 3: Make user_id NOT NULL after assigning values
ALTER TABLE clients ALTER COLUMN user_id SET NOT NULL;

-- Step 4: Update unique constraint to be per-user
-- Drop old unique constraint if exists
ALTER TABLE clients DROP CONSTRAINT IF EXISTS clients_cuit_key;
-- Add new unique constraint per user
ALTER TABLE clients ADD CONSTRAINT clients_user_cuit_unique UNIQUE(user_id, cuit);

-- Step 5: Create index for performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);

-- Step 6: Drop old RLS policies
DROP POLICY IF EXISTS "Admins can manage clients" ON clients;
DROP POLICY IF EXISTS "Staff can view assigned clients" ON clients;

-- Step 7: Create new multi-tenancy policies
CREATE POLICY "Users can view own clients" ON clients
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own clients" ON clients
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own clients" ON clients
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own clients" ON clients
  FOR DELETE
  USING (user_id = auth.uid());

-- Admin override
CREATE POLICY "Admins can manage all clients" ON clients
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@contaflow.com'
    )
  );

-- Step 8: Ensure processed_files has user_id as NOT NULL
ALTER TABLE processed_files ALTER COLUMN user_id SET NOT NULL;

-- Step 9: Ensure activity_log has user_id as NOT NULL
ALTER TABLE activity_log ALTER COLUMN user_id SET NOT NULL;


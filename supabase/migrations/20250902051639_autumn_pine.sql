/*
  # Create sessions and uploaded files tables

  1. New Tables
    - `sessions`
      - `id` (uuid, primary key)
      - `name` (text) - session name
      - `created_at` (timestamp)
      - `user_id` (uuid) - references auth.users
      - `file_count` (integer) - number of uploaded files
    - `uploaded_files`
      - `id` (uuid, primary key)
      - `session_id` (uuid) - references sessions
      - `filename` (text) - original filename
      - `data` (jsonb) - parsed CSV data
      - `uploaded_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Users can only access their own sessions and files
    - Cascade delete files when session is deleted

  3. Indexes
    - Index on user_id for sessions
    - Index on session_id for uploaded_files
*/

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_count integer DEFAULT 0
);

-- Create uploaded_files table
CREATE TABLE IF NOT EXISTS uploaded_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE NOT NULL,
  filename text NOT NULL,
  data jsonb NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sessions
CREATE POLICY "Users can view own sessions"
  ON sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions"
  ON sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions"
  ON sessions
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for uploaded_files
CREATE POLICY "Users can view files from own sessions"
  ON uploaded_files
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = uploaded_files.session_id 
      AND sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can upload files to own sessions"
  ON uploaded_files
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = uploaded_files.session_id 
      AND sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete files from own sessions"
  ON uploaded_files
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sessions 
      WHERE sessions.id = uploaded_files.session_id 
      AND sessions.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_session_id ON uploaded_files(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at DESC);
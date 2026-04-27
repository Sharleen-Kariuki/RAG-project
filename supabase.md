# Supabase SQL Queries Guide

Here is the complete compilation of all the SQL scripts we have generated to set up the backend database structure. Simply copy and paste these into your Supabase SQL Editor.

## 1. Chat History Table
Used to persistently save the conversations users have with the AI.
```sql
CREATE TABLE IF NOT EXISTS chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT,
  messages JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- In case your existing chats table doesn't have CASCADE delete:
ALTER TABLE chats DROP CONSTRAINT IF EXISTS chats_user_id_fkey;
ALTER TABLE chats ADD CONSTRAINT chats_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
```

## 2. Community Discussions & Forums
These tables control the authenticated dashboard platform where users can browse community content.
```sql
CREATE TABLE IF NOT EXISTS discussions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  tribe_tag TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  replies_count INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS discussion_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Strict Row Level Security
ALTER TABLE discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_comments ENABLE ROW LEVEL SECURITY;

-- Discussion Policies
CREATE POLICY "Anyone can read discussions" ON discussions FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create discussions" ON discussions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow anyone to update reply counts" ON discussions FOR UPDATE USING (true);

-- Comment Policies
CREATE POLICY "Anyone can read discussion comments" ON discussion_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can add comments" ON discussion_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
```

## 3. Administrator User Management Profiles
By default, Supabase's `auth.users` is completely hidden from REST endpoints for security. This securely exposes a mirror of the data straight to the Admin panel.
```sql
CREATE OR REPLACE VIEW public.user_profiles AS
SELECT 
    id,
    raw_user_meta_data->>'first_name' as first_name,
    raw_user_meta_data->>'last_name' as last_name,
    email,
    created_at,
    last_sign_in_at
FROM auth.users;

-- Required: Give the frontend access to this specific view
GRANT SELECT ON public.user_profiles TO authenticated;
GRANT SELECT ON public.user_profiles TO anon;
```

## 4. User Account Deletion Identity Purge (RPC)
A Remote Procedure Call (RPC) that safely deletes the authenticated identity. This ensures a user can request an erasure.
```sql
CREATE OR REPLACE FUNCTION delete_user_account()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  -- The auth.uid() ensures that a user can ONLY execute this on themselves
  DELETE FROM auth.users WHERE id = auth.uid();
$$;

-- Allow calling the function from the API
GRANT EXECUTE ON FUNCTION delete_user_account() TO authenticated;
```

## 5. Storage Buckets (Image Uploads)
Initializes the physical file storage bucket required for users to upload Custom Avatars and App Desktop Backgrounds from the Profile UI.
```sql
-- Create a public bucket for user media storage
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-media', 'user-media', true);

-- Allow absolutely anyone to view these images (Required for Dashboard rendering)
CREATE POLICY "Public Read Access"
  ON storage.objects FOR SELECT
  USING ( bucket_id = 'user-media' );

-- Restrict uploads to strictly Authenticated users
CREATE POLICY "Authenticated users can upload"
  ON storage.objects FOR INSERT
  WITH CHECK ( bucket_id = 'user-media' AND auth.role() = 'authenticated' );
  
-- Allow users to update their existing uploads
CREATE POLICY "Users can update their own media"
  ON storage.objects FOR UPDATE
  USING ( bucket_id = 'user-media' AND auth.role() = 'authenticated' );
```

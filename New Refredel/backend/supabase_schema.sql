-- Copy and paste this into the Supabase SQL Editor
-- This script sets up the database schema for the University ERP

-- 1. Create Users Table
CREATE TABLE public.users (
    id TEXT PRIMARY KEY, -- STU12345 or ADM123
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL, -- Stored as bcrypt hash from backend
    role TEXT NOT NULL CHECK (role IN ('student', 'admin', 'faculty', 'staff')),
    course TEXT, -- Only for students
    contact TEXT,
    dept TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Complaints Table
CREATE TABLE public.complaints (
    id TEXT PRIMARY KEY, -- CMP+RandomNumber
    "studentId" TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Resolved', 'Reopened')),
    referral TEXT DEFAULT '',
    remarks TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Notifications Table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "userId" TEXT REFERENCES public.users(id) ON DELETE CASCADE, -- Specific user (student)
    role TEXT, -- Or role-based notification (all 'admin's)
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    icon TEXT DEFAULT 'fa-bell',
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS) - Basic Setup allowing backend service role bypass
-- (Since our backend uses the Anon Key currently, we'll configure simple true policies for testing)
-- In a real production app using Supabase Auth, these would be locked down.

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow All operations for Service/Anon" ON public.users FOR ALL USING (true);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow All operations for Service/Anon" ON public.complaints FOR ALL USING (true);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow All operations for Service/Anon" ON public.notifications FOR ALL USING (true);

-- 5. Insert Default Admin User
-- Password is 'admin123' (bcrypt hashed)
INSERT INTO public.users (id, name, email, password, role)
VALUES (
    'admin', 
    'System Admin', 
    'admin@university.edu', 
    '$2a$10$eE0mEDD8d/y4jItJOS1i8e8s.zT8S2sZ/YFz8X5n/Z3h9Qc8o9q/S', 
    'admin'
) ON CONFLICT (id) DO NOTHING;

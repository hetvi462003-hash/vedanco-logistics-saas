-- Vedanco Logistics Platform - Full Database Schema
-- Run this in your Supabase SQL Editor

-- 1. USERS TABLE (Auth & Profile sync)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT auth.uid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    full_name TEXT,
    email TEXT UNIQUE,
    phone TEXT,
    role TEXT CHECK (role IN ('client', 'transporter', 'driver', 'admin')),
    is_verified BOOLEAN DEFAULT FALSE,
    wallet_balance NUMERIC DEFAULT 0
);

-- 2. BOOKINGS TABLE (Loads & Trips)
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    route TEXT NOT NULL,
    date TEXT,
    vehicle TEXT,
    distance_km TEXT,
    type TEXT,
    amount TEXT,
    total_amount NUMERIC DEFAULT 0,
    advance_amount NUMERIC DEFAULT 0,
    remaining_amount NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'pending',
    order_status TEXT DEFAULT 'pending',
    payment_status TEXT DEFAULT 'pending',
    payment_type TEXT DEFAULT 'split',
    advance_paid BOOLEAN DEFAULT FALSE,
    remaining_paid BOOLEAN DEFAULT FALSE,
    client_name TEXT,
    client_phone TEXT,
    client_email TEXT,
    transporter_id TEXT,
    driver TEXT,
    truck TEXT,
    transporter_payout_status TEXT DEFAULT 'pending',
    payment_id TEXT,
    payment_ref TEXT,
    payment_screenshot TEXT,
    pod_photo TEXT,
    pod_signature TEXT,
    pod_document TEXT,
    CONSTRAINT check_split_payment CHECK (total_amount = advance_amount + remaining_amount)
);

-- 3. VEHICLES TABLE (Transporter's Fleet)
CREATE TABLE IF NOT EXISTS public.vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id TEXT,
    truck_number TEXT UNIQUE,
    truck_type TEXT,
    driver_name TEXT,
    driver_phone TEXT,
    status TEXT DEFAULT 'available' -- 'available', 'on_trip', 'maintenance'
);

-- 4. PAYOUT REQUESTS (Transporter Earnings)
CREATE TABLE IF NOT EXISTS public.payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transporter_id TEXT,
    booking_id TEXT REFERENCES public.bookings(id),
    amount NUMERIC,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    method TEXT,
    processed_at TIMESTAMP WITH TIME ZONE
);

-- 5. ADMIN WALLET & ESCROW
CREATE TABLE IF NOT EXISTS public.admin_wallet (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    total_escrow_balance NUMERIC DEFAULT 0,
    pending_approvals_count INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. ADMIN AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.admin_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    admin_id TEXT,
    action TEXT, -- e.g. 'Approve Payment', 'Reject POD'
    details JSONB
);

-- ENABLE RLS ON ALL TABLES
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- PERMISSIVE POLICIES FOR DEVELOPMENT
-- (Note: In production, you would restrict these significantly)
CREATE POLICY "Public Read Access" ON public.users FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON public.vehicles FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON public.payout_requests FOR SELECT USING (true);

CREATE POLICY "Public Insert Access" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Access" ON public.bookings FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public Insert Access" ON public.payout_requests FOR INSERT WITH CHECK (true);

-- 7. INVOICES TABLE
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id TEXT REFERENCES public.bookings(id),
    client_id TEXT,
    transporter_id TEXT,
    freight_amount NUMERIC,
    gst_amount NUMERIC,
    platform_fee NUMERIC,
    total_amount NUMERIC,
    status TEXT DEFAULT 'unpaid', -- 'paid', 'unpaid'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ENABLE RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- POLICIES
CREATE POLICY "Public Read Access" ON public.invoices FOR SELECT USING (true);
CREATE POLICY "Public Insert Access" ON public.invoices FOR INSERT WITH CHECK (true);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_invoices_trip ON public.invoices(trip_id);
CREATE INDEX IF NOT EXISTS idx_invoices_client ON public.invoices(client_id);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_owner ON public.vehicles(owner_id);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON public.payout_requests(status);

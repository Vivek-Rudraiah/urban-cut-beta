-- Enhanced booking system for customer-salon real-time sync

-- Add address support to profiles
ALTER TABLE profiles 
ADD COLUMN address_line1 TEXT,
ADD COLUMN address_line2 TEXT,
ADD COLUMN city TEXT,
ADD COLUMN state TEXT,
ADD COLUMN postal_code TEXT,
ADD COLUMN country TEXT DEFAULT 'India',
ADD COLUMN latitude DECIMAL(10, 8),
ADD COLUMN longitude DECIMAL(11, 8),
ADD COLUMN phone_verified BOOLEAN DEFAULT FALSE;

-- Enhanced bookings table
ALTER TABLE bookings
ADD COLUMN customer_address_id REFERENCES profiles(id),
ADD COLUMN pickup_address JSONB,
ADD COLUMN dropoff_address JSONB,
ADD COLUMN notes TEXT,
ADD COLUMN estimated_duration INTEGER, -- in minutes
ADD COLUMN actual_start_time TIMESTAMP WITH TIME ZONE,
ADD COLUMN actual_end_time TIMESTAMP WITH TIME ZONE,
ADD COLUMN vendor_notes TEXT,
ADD COLUMN status_history JSONB DEFAULT '[]'::jsonb;

-- Create booking status types
CREATE TYPE booking_status AS ENUM (
    'pending',      -- Customer placed booking
    'confirmed',    -- Vendor accepted
    'rejected',     -- Vendor rejected
    'in_progress', -- Service started
    'completed',    -- Service completed
    'cancelled',    -- Cancelled by customer
    'no_show'       -- Customer didn't show up
);

-- Update bookings with new status type
ALTER TABLE bookings ALTER COLUMN status TYPE booking_status USING status::booking_status;

-- Create addresses table for customer saved addresses
CREATE TABLE IF NOT EXISTS customer_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    label TEXT NOT NULL, -- 'Home', 'Office', 'Other'
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    country TEXT DEFAULT 'India',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create service areas for salon (since single shop)
CREATE TABLE IF NOT EXISTS service_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
    area_name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    service_radius_km INTEGER DEFAULT 10, -- Service radius in kilometers
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create booking notifications table
CREATE TABLE IF NOT EXISTS booking_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'new_booking', 'booking_confirmed', 'booking_rejected', etc.
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default service area for the single salon
INSERT INTO service_areas (salon_id, area_name, city, state, latitude, longitude, service_radius_km)
SELECT 
    id,
    'Main Service Area',
    'Mumbai',  -- Update with actual city
    'Maharashtra',
    19.0760,  -- Update with actual coordinates
    72.8777,
    15
FROM salons 
LIMIT 1;

-- RLS Policies
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_notifications ENABLE ROW LEVEL SECURITY;

-- Customer addresses policy
CREATE POLICY "Customers can manage their own addresses" ON customer_addresses
    FOR ALL USING (auth.uid() = customer_id);

-- Service areas policy (read-only for customers)
CREATE POLICY "Anyone can view service areas" ON service_areas
    FOR SELECT USING (is_active = true);

-- Booking notifications policy
CREATE POLICY "Users can view their notifications" ON booking_notifications
    FOR SELECT USING (auth.uid() = recipient_id);

CREATE POLICY "System can create notifications" ON booking_notifications
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their notifications" ON booking_notifications
    FOR UPDATE USING (auth.uid() = recipient_id);

-- Indexes for performance
CREATE INDEX idx_customer_addresses_customer_id ON customer_addresses(customer_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_salon_status ON bookings(salon_id, status);
CREATE INDEX idx_booking_notifications_recipient ON booking_notifications(recipient_id);
CREATE INDEX idx_booking_notifications_read ON booking_notifications(is_read);

-- Function to update booking status history
CREATE OR REPLACE FUNCTION update_booking_status_history()
RETURNS TRIGGER AS $$
BEGIN
    -- Add status change to history
    NEW.status_history = COALESCE(OLD.status_history, '[]'::jsonb) || 
        jsonb_build_object(
            'status', NEW.status,
            'timestamp', NOW(),
            'changed_by', auth.uid()
        );
    
    -- Create notification for status changes
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO booking_notifications (booking_id, recipient_id, type, message)
        VALUES (
            NEW.id,
            CASE 
                WHEN NEW.status = 'pending' THEN NEW.customer_id
                WHEN NEW.status IN ('confirmed', 'rejected') THEN NEW.customer_id
                ELSE NEW.customer_id
            END,
            'booking_status_changed',
            CASE 
                WHEN NEW.status = 'pending' THEN 'New booking placed'
                WHEN NEW.status = 'confirmed' THEN 'Booking confirmed by salon'
                WHEN NEW.status = 'rejected' THEN 'Booking rejected by salon'
                WHEN NEW.status = 'in_progress' THEN 'Service started'
                WHEN NEW.status = 'completed' THEN 'Service completed'
                ELSE 'Booking status updated'
            END
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for booking status updates
CREATE TRIGGER booking_status_update
    AFTER UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_booking_status_history();

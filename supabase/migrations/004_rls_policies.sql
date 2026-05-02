-- Row Level Security Policies for Role-Based Access Control

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can create own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update own bookings" ON bookings;

-- Profiles RLS Policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update all profiles" ON profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Bookings RLS Policies
CREATE POLICY "Customers can view own bookings" ON bookings
  FOR SELECT USING (
    auth.uid() = customer_id AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'customer'
    )
  );

CREATE POLICY "Owners can view bookings for their salons" ON bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    ) AND
    EXISTS (
      SELECT 1 FROM salon_owners 
      WHERE profile_id = auth.uid() AND salon_id = bookings.salon_id AND status = 'approved'
    )
  );

CREATE POLICY "Admins can view all bookings" ON bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Customers can create own bookings" ON bookings
  FOR INSERT WITH CHECK (
    auth.uid() = customer_id AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'customer'
    )
  );

CREATE POLICY "Customers can update own bookings" ON bookings
  FOR UPDATE USING (
    auth.uid() = customer_id AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'customer'
    )
  );

CREATE POLICY "Owners can update booking status for their salons" ON bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    ) AND
    EXISTS (
      SELECT 1 FROM salon_owners 
      WHERE profile_id = auth.uid() AND salon_id = bookings.salon_id AND status = 'approved'
    )
  );

CREATE POLICY "Admins can update all bookings" ON bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Salons RLS Policies
CREATE POLICY "Salons are publicly viewable" ON salons
  FOR SELECT USING (true);

CREATE POLICY "Owners can update their own salons" ON salons
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    ) AND
    EXISTS (
      SELECT 1 FROM salon_owners 
      WHERE profile_id = auth.uid() AND salon_id = salons.id AND status = 'approved'
    )
  );

CREATE POLICY "Admins can update all salons" ON salons
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Owners can create new salons" ON salons
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    )
  );

-- Services RLS Policies
CREATE POLICY "Services are publicly viewable" ON services
  FOR SELECT USING (true);

CREATE POLICY "Owners can manage services for their salons" ON services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    ) AND
    EXISTS (
      SELECT 1 FROM salon_owners 
      WHERE profile_id = auth.uid() AND salon_id = services.salon_id AND status = 'approved'
    )
  );

CREATE POLICY "Admins can manage all services" ON services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Barbers RLS Policies
CREATE POLICY "Barbers are publicly viewable" ON barbers
  FOR SELECT USING (true);

CREATE POLICY "Owners can manage barbers for their salons" ON barbers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'owner'
    ) AND
    EXISTS (
      SELECT 1 FROM salon_owners 
      WHERE profile_id = auth.uid() AND salon_id = barbers.salon_id AND status = 'approved'
    )
  );

CREATE POLICY "Admins can manage all barbers" ON barbers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Favorites RLS Policies
CREATE POLICY "Users can view own favorites" ON favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorites" ON favorites
  FOR ALL USING (auth.uid() = user_id);

-- Create function to check if user is approved owner for a salon
CREATE OR REPLACE FUNCTION public.is_approved_owner(salon_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM salon_owners so
    JOIN profiles p ON so.profile_id = p.id
    WHERE so.profile_id = auth.uid() 
      AND so.salon_id = salon_uuid 
      AND so.status = 'approved'
      AND p.role = 'owner'
  );
END;
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$;

-- Add role column to profiles table for role-based access control

-- Add role column to profiles table
ALTER TABLE profiles 
ADD COLUMN role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'owner', 'admin'));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Update existing profiles to have 'customer' role by default
UPDATE profiles SET role = 'customer' WHERE role IS NULL;

-- Create salon_owners table for owner-salon relationships
CREATE TABLE IF NOT EXISTS salon_owners (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_owner_salon UNIQUE (profile_id, salon_id)
);

-- Enable RLS on salon_owners
ALTER TABLE salon_owners ENABLE ROW LEVEL SECURITY;

-- RLS policies for salon_owners
CREATE POLICY "Owners can view their own requests" ON salon_owners
  FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Owners can insert their own requests" ON salon_owners
  FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Admins can view all owner requests" ON salon_owners
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update owner requests" ON salon_owners
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Trigger for updated_at
CREATE TRIGGER update_salon_owners_updated_at BEFORE UPDATE ON salon_owners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle role-based user creation
CREATE OR REPLACE FUNCTION public.handle_new_user_with_role()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop old trigger and create new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_with_role();

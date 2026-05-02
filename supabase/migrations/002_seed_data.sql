-- Seed data for Urban Cut Salon Booking System

-- Insert salons
INSERT INTO salons (id, name, image, hero, rating, reviews, distance, wait_time, open_now, address, description) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Noir Atelier', '/assets/salon-1.jpg', '/assets/salon-hero.jpg', 4.9, 842, '0.4 km', '5 min', true, '12 Mercer St, SoHo', 'An intimate, dimly-lit atelier where precision cuts meet considered craft. Reserved for the modern gentleman.'),
('550e8400-e29b-41d4-a716-446655440002', 'Maison D''Or', '/assets/salon-2.jpg', '/assets/salon-2.jpg', 4.8, 612, '1.1 km', '12 min', true, '88 Madison Ave', 'Marble, gold and a quiet hum. A full-service salon for those who treat grooming as ritual.'),
('550e8400-e29b-41d4-a716-446655440003', 'The Iron Chair', '/assets/salon-3.jpg', '/assets/salon-3.jpg', 4.7, 405, '2.3 km', '20 min', false, '204 Hudson St', 'Industrial heritage barbershop. Edison bulbs, leather chairs, classic technique.')
ON CONFLICT (id) DO NOTHING;

-- Insert services for each salon
INSERT INTO services (salon_id, name, duration, price) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Signature Cut', '45 min', 55),
('550e8400-e29b-41d4-a716-446655440001', 'Beard Sculpt', '30 min', 35),
('550e8400-e29b-41d4-a716-446655440001', 'Cut + Beard Combo', '1 hr', 80),
('550e8400-e29b-41d4-a716-446655440001', 'Hot Towel Shave', '30 min', 40),
('550e8400-e29b-41d4-a716-446655440001', 'Color & Style', '1.5 hr', 120),
('550e8400-e29b-41d4-a716-446655440002', 'Signature Cut', '45 min', 55),
('550e8400-e29b-41d4-a716-446655440002', 'Beard Sculpt', '30 min', 35),
('550e8400-e29b-41d4-a716-446655440002', 'Cut + Beard Combo', '1 hr', 80),
('550e8400-e29b-41d4-a716-446655440002', 'Hot Towel Shave', '30 min', 40),
('550e8400-e29b-41d4-a716-446655440002', 'Color & Style', '1.5 hr', 120),
('550e8400-e29b-41d4-a716-446655440003', 'Signature Cut', '45 min', 55),
('550e8400-e29b-41d4-a716-446655440003', 'Beard Sculpt', '30 min', 35),
('550e8400-e29b-41d4-a716-446655440003', 'Cut + Beard Combo', '1 hr', 80),
('550e8400-e29b-41d4-a716-446655440003', 'Hot Towel Shave', '30 min', 40),
('550e8400-e29b-41d4-a716-446655440003', 'Color & Style', '1.5 hr', 120)
ON CONFLICT DO NOTHING;

-- Insert barbers
INSERT INTO barbers (id, salon_id, name, specialty, rating, reviews, photo, status) VALUES
('550e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440001', 'Marcus Vale', 'Fades & Beard Sculpt', 4.9, 312, '/assets/barber-1.jpg', 'available'),
('550e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440002', 'Elena Cross', 'Color & Balayage', 4.8, 198, '/assets/barber-2.jpg', 'busy'),
('550e8400-e29b-41d4-a716-446655440103', '550e8400-e29b-41d4-a716-446655440001', 'Kai Tanaka', 'Sharp Cuts & Styling', 5.0, 421, '/assets/barber-3.jpg', 'available'),
('550e8400-e29b-41d4-a716-446655440104', '550e8400-e29b-41d4-a716-446655440003', 'Jordan Reyes', 'Classic Barbering', 4.7, 156, '/assets/barber-1.jpg', 'off'),
('550e8400-e29b-41d4-a716-446655440105', '550e8400-e29b-41d4-a716-446655440002', 'Sofia Lin', 'Bridal & Updos', 4.9, 289, '/assets/barber-2.jpg', 'available')
ON CONFLICT (id) DO NOTHING;

-- Update busy barbers
UPDATE barbers SET busy_until = '6:25 PM' WHERE id = '550e8400-e29b-41d4-a716-446655440102';

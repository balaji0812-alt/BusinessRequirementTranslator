-- Insert sample seats for demonstration
INSERT INTO seats (seat_number, zone, floor, status, amenities) VALUES
('A001', 'Zone A', 3, 'available', '{"monitor": "27\" 4K", "power": true, "ethernet": true, "phone": true}'),
('A002', 'Zone A', 3, 'occupied', '{"monitor": "27\" 4K", "power": true, "ethernet": true, "phone": true}'),
('A003', 'Zone A', 3, 'available', '{"monitor": "27\" 4K", "power": true, "ethernet": true, "phone": true}'),
('A004', 'Zone A', 3, 'reserved', '{"monitor": "27\" 4K", "power": true, "ethernet": true, "phone": true}'),
('B001', 'Zone B', 3, 'available', '{"monitor": "24\" HD", "power": true, "ethernet": true, "phone": false}'),
('B002', 'Zone B', 3, 'available', '{"monitor": "24\" HD", "power": true, "ethernet": true, "phone": false}'),
('B003', 'Zone B', 3, 'occupied', '{"monitor": "24\" HD", "power": true, "ethernet": true, "phone": false}'),
('B004', 'Zone B', 3, 'available', '{"monitor": "24\" HD", "power": true, "ethernet": true, "phone": false}'),
('C001', 'Zone C', 3, 'available', '{"monitor": "32\" 4K", "power": true, "ethernet": true, "phone": true}'),
('C002', 'Zone C', 3, 'available', '{"monitor": "32\" 4K", "power": true, "ethernet": true, "phone": true}'),
('C003', 'Zone C', 3, 'maintenance', '{"monitor": "32\" 4K", "power": true, "ethernet": true, "phone": true}'),
('C004', 'Zone C', 3, 'available', '{"monitor": "32\" 4K", "power": true, "ethernet": true, "phone": true}'),
('D001', 'Zone D', 3, 'available', '{"monitor": "27\" HD", "power": true, "ethernet": true, "phone": false}'),
('D002', 'Zone D', 3, 'occupied', '{"monitor": "27\" HD", "power": true, "ethernet": true, "phone": false}'),
('D003', 'Zone D', 3, 'available', '{"monitor": "27\" HD", "power": true, "ethernet": true, "phone": false}'),
('D004', 'Zone D', 3, 'available', '{"monitor": "27\" HD", "power": true, "ethernet": true, "phone": false}');

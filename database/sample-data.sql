-- Fictional sample data. Run after schema.sql on the empty tables.
-- Dates are relative to the day the script runs, so the dashboard always
-- shows a delayed order and some upcoming deliveries.
USE procurement_db;

SET @y = YEAR(CURDATE());

INSERT INTO supplier
  (supplier_id, supplier_code, company_name, contact_person, email, phone, address, city, status) VALUES
  (1, 'SUP-001', 'Deccan Office Supplies',   'Anita Rao',     'sales@deccanoffice.example',   '080-5550-1001', '14 Residency Road',        'Bengaluru', 'ACTIVE'),
  (2, 'SUP-002', 'Coromandel Tech Traders',  'Vikram Iyer',   'orders@coromandel.example',    '044-5550-1002', '22 Mount Road',            'Chennai',   'ACTIVE'),
  (3, 'SUP-003', 'Sahyadri Furniture Works', 'Meera Kulkarni','hello@sahyadrifurn.example',   '020-5550-1003', 'Plot 9, MIDC Bhosari',     'Pune',      'ACTIVE'),
  (4, 'SUP-004', 'Charminar Lab Equipment',  'Imran Sheikh',  'quotes@charminarlab.example',  '040-5550-1004', '5 Nampally Station Road',  'Hyderabad', 'ACTIVE'),
  (5, 'SUP-005', 'Malabar Paper Mart',       'Latha Menon',   'contact@malabarpaper.example', '0484-555-1005', 'Market Road',              'Kochi',     'INACTIVE');

INSERT INTO product
  (product_id, sku, product_name, description, unit, standard_price, active) VALUES
  (1, 'LAP-14-I5',   'Laptop 14 inch, 16 GB RAM', 'Business laptop with 512 GB SSD',       'Each',  58000.00, TRUE),
  (2, 'CHR-ERG-01',  'Ergonomic office chair',    'Adjustable height with lumbar support', 'Each',   7200.00, TRUE),
  (3, 'PAP-A4-75',   'A4 paper 75 GSM',           'Ream of 500 sheets',                    'Ream',    260.00, TRUE),
  (4, 'MIC-BIN-40X', 'Binocular microscope 40x',  'LED illumination, for teaching labs',   'Each',  18500.00, TRUE),
  (5, 'PRJ-FHD-35',  'Full HD projector',         '3500 lumens with HDMI input',           'Each',  42000.00, TRUE),
  (6, 'TON-12A',     'Laser toner cartridge 12A', 'Discontinued printer model',            'Each',   1900.00, FALSE);

INSERT INTO purchase_requisition
  (requisition_id, request_number, request_date, department, requested_by, required_date,
   product_id, quantity, estimated_price, status, remarks) VALUES
  (1, CONCAT('PR-', @y, '-0001'), CURDATE() - INTERVAL 60 DAY, 'Administration',   'Rohan Shetty', CURDATE() - INTERVAL 30 DAY, 3, 200,   260.00, 'CLOSED',    'Quarterly stationery'),
  (2, CONCAT('PR-', @y, '-0002'), CURDATE() - INTERVAL 35 DAY, 'Computer Science', 'Divya Nair',   CURDATE() - INTERVAL 2 DAY,  1,  12, 58000.00, 'ORDERED',   'New lab batch'),
  (3, CONCAT('PR-', @y, '-0003'), CURDATE() - INTERVAL 20 DAY, 'Human Resources',  'Arjun Patel',  CURDATE() + INTERVAL 10 DAY, 2,  25,  7200.00, 'ORDERED',   'Second floor seating'),
  (4, CONCAT('PR-', @y, '-0004'), CURDATE() - INTERVAL 10 DAY, 'Biotechnology',    'Sneha Reddy',  CURDATE() + INTERVAL 25 DAY, 4,   8, 18500.00, 'APPROVED',  'Compare at least three suppliers'),
  (5, CONCAT('PR-', @y, '-0005'), CURDATE() - INTERVAL 4 DAY,  'Marketing',        'Farah Khan',   CURDATE() + INTERVAL 30 DAY, 5,   2, 42000.00, 'SUBMITTED', NULL),
  (6, CONCAT('PR-', @y, '-0006'), CURDATE() - INTERVAL 3 DAY,  'Finance',          'Nikhil Joshi', CURDATE() + INTERVAL 20 DAY, 2,   6,  7200.00, 'REJECTED',  'Existing chairs to be repaired'),
  (7, CONCAT('PR-', @y, '-0007'), CURDATE() - INTERVAL 1 DAY,  'Administration',   'Rohan Shetty', CURDATE() + INTERVAL 35 DAY, 3, 150,   260.00, 'DRAFT',     NULL);

INSERT INTO quotation
  (quotation_id, quotation_number, supplier_id, requisition_id, quotation_date, validity_date,
   quoted_amount, delivery_days, status) VALUES
  (1, 'DOS/1184',  1, 1, CURDATE() - INTERVAL 55 DAY, CURDATE() - INTERVAL 25 DAY,  50000.00, 5,  'ACCEPTED'),
  (2, 'CTT-Q-771', 2, 2, CURDATE() - INTERVAL 30 DAY, CURDATE() + INTERVAL 5 DAY,  684000.00, 21, 'ACCEPTED'),
  (3, 'DOS/1201',  1, 2, CURDATE() - INTERVAL 29 DAY, CURDATE() + INTERVAL 1 DAY,  702000.00, 14, 'REJECTED'),
  (4, 'SFW-0392',  3, 3, CURDATE() - INTERVAL 15 DAY, CURDATE() + INTERVAL 15 DAY, 172500.00, 18, 'ACCEPTED'),
  (5, 'CLE-2210',  4, 4, CURDATE() - INTERVAL 6 DAY,  CURDATE() + INTERVAL 24 DAY, 144000.00, 15, 'RECEIVED'),
  (6, 'CTT-Q-803', 2, 4, CURDATE() - INTERVAL 5 DAY,  CURDATE() + INTERVAL 25 DAY, 139200.00, 22, 'RECEIVED'),
  (7, 'DOS/1230',  1, 4, CURDATE() - INTERVAL 5 DAY,  CURDATE() + INTERVAL 20 DAY, 151600.00, 7,  'RECEIVED');

INSERT INTO purchase_order
  (purchase_order_id, po_number, supplier_id, requisition_id, quotation_id, order_date,
   expected_delivery_date, quantity, total_amount, status) VALUES
  (1, CONCAT('PO-', @y, '-0001'), 1, 1, 1,    CURDATE() - INTERVAL 50 DAY, CURDATE() - INTERVAL 45 DAY, 200,  50000.00, 'RECEIVED'),
  (2, CONCAT('PO-', @y, '-0002'), 2, 2, 2,    CURDATE() - INTERVAL 25 DAY, CURDATE() - INTERVAL 4 DAY,   12, 684000.00, 'PARTIALLY_RECEIVED'),
  (3, CONCAT('PO-', @y, '-0003'), 3, 3, 4,    CURDATE() - INTERVAL 12 DAY, CURDATE() + INTERVAL 6 DAY,   20, 138000.00, 'ISSUED'),
  (4, CONCAT('PO-', @y, '-0004'), 1, 3, NULL, CURDATE() - INTERVAL 2 DAY,  CURDATE() + INTERVAL 12 DAY,   5,  36000.00, 'DRAFT');

-- Symptoms
INSERT INTO symptoms (id, name) VALUES
(1, 'Fever'),
(2, 'Headache'),
(3, 'Body Pain'),
(4, 'Acidity'),
(5, 'Heartburn'),
(6, 'Allergy'),
(7, 'Bacterial Infection'),
(8, 'Blood Clot Prevention'),
(9, 'Asthma'),
(10, 'Calcium Deficiency');

-- Medicines (image_url left NULL initially; SafeImage renders fallback until uploaded via Cloudinary)
INSERT INTO medicines
(id, name, generic_name, brand, strength, category, price, stock_qty, low_stock_threshold, expiry_date, requires_prescription, image_url, description)
VALUES
(1,  'Napa',      'Paracetamol',       'Beximco',   '500mg', 'Pain & Fever',   12.00, 120, 15, DATE_ADD(CURDATE(), INTERVAL 400 DAY), FALSE, NULL, 'Fast relief for fever, mild headache, and everyday body aches.'),
(2,  'Napa Extra','Paracetamol',       'Beximco',   '500mg', 'Pain & Fever',   25.00,  80, 15, DATE_ADD(CURDATE(), INTERVAL 360 DAY), FALSE, NULL, 'Paracetamol with caffeine for stronger headache and migraine relief.'),
(3,  'Ecosprin',  'Aspirin',           'ACME',      '75mg',  'Cardiac Care',   15.00,  90, 15, DATE_ADD(CURDATE(), INTERVAL 300 DAY), FALSE, NULL, 'Low-dose antiplatelet therapy commonly used for heart protection.'),
(4,  'Profen',    'Ibuprofen',         'Square',    '400mg', 'Pain & Fever',   30.00,  65, 10, DATE_ADD(CURDATE(), INTERVAL 280 DAY), FALSE, NULL, 'NSAID pain reliever for inflammation, joint aches, and dental pain.'),
(5,  'Seclo',     'Omeprazole',        'Square',    '20mg',  'Gastric Care',   60.00, 110, 15, DATE_ADD(CURDATE(), INTERVAL 320 DAY), FALSE, NULL, 'Proton pump inhibitor for acidity, acid reflux, and stomach ulcers.'),
(6,  'Warfin',    'Warfarin',          'Incepta',   '5mg',   'Cardiac Care',   85.00,   6, 10, DATE_ADD(CURDATE(), INTERVAL 240 DAY), TRUE,  NULL, 'Prescription anticoagulant used to prevent harmful blood clots.'),
(7,  'Clopid',    'Clopidogrel',       'Beximco',   '75mg',  'Cardiac Care',  120.00,  45, 10, DATE_ADD(CURDATE(), INTERVAL 310 DAY), TRUE,  NULL, 'Prescription antiplatelet medication for cardiovascular protection.'),
(8,  'Ciprocin',  'Ciprofloxacin',     'Square',    '500mg', 'Antibiotics',   150.00,  50, 10, DATE_ADD(CURDATE(), INTERVAL 270 DAY), TRUE,  NULL, 'Broad-spectrum fluoroquinolone antibiotic for bacterial infections.'),
(9,  'Calbo',     'Calcium Carbonate', 'Square',    '500mg', 'Supplements',    70.00,  40, 10, DATE_ADD(CURDATE(), INTERVAL 18 DAY),  FALSE, NULL, 'Calcium supplement supporting bone strength and mineral balance.'),
(10, 'Azith',     'Azithromycin',      'Renata',    '500mg', 'Antibiotics',   180.00,   4, 10, DATE_ADD(CURDATE(), INTERVAL 200 DAY), TRUE,  NULL, 'Macrolide antibiotic prescribed for respiratory and throat infections.'),
(11, 'Alatrol',   'Cetirizine',        'Square',    '10mg',  'Allergy Relief', 35.00, 100, 15, DATE_ADD(CURDATE(), INTERVAL 390 DAY), FALSE, NULL, 'Antihistamine for seasonal allergies, sneezing, and itchy eyes.'),
(12, 'Fexo',      'Fexofenadine',      'Square',    '120mg', 'Allergy Relief', 90.00,  25, 10, DATE_ADD(CURDATE(), INTERVAL 12 DAY),  FALSE, NULL, 'Non-drowsy antihistamine for allergic rhinitis and hives.'),
(13, 'Monas',     'Montelukast',       'ACME',      '10mg',  'Respiratory',   160.00,  60, 10, DATE_ADD(CURDATE(), INTERVAL 350 DAY), TRUE,  NULL, 'Daily controller medication for asthma and allergy symptom prevention.'),
(14, 'Moxacil',   'Amoxicillin',       'Square',    '500mg', 'Antibiotics',    95.00,   7, 10, DATE_ADD(CURDATE(), INTERVAL 22 DAY),  TRUE,  NULL, 'Penicillin-class antibiotic for ear, sinus, and chest infections.'),
(15, 'Sergel',    'Esomeprazole',      'Healthcare','20mg',  'Gastric Care',   70.00,  85, 15, DATE_ADD(CURDATE(), INTERVAL 340 DAY), FALSE, NULL, 'Acid reducer for persistent heartburn and GERD symptoms.'),
(16, 'Ibu-Old',   'Ibuprofen',         'Generic',   '200mg', 'Pain & Fever',   20.00,  15, 10, DATE_SUB(CURDATE(), INTERVAL 10 DAY),  FALSE, NULL, 'Expired stock sample used to verify expiry blocking and admin alerts.');

-- Medicine <-> Symptom links
INSERT INTO medicine_symptoms (medicine_id, symptom_id) VALUES
(1, 1), (1, 2), (1, 3),
(2, 1), (2, 2),
(3, 8), (3, 3),
(4, 1), (4, 2), (4, 3),
(5, 4), (5, 5),
(6, 8),
(7, 8),
(8, 7),
(9, 10), (9, 4),
(10, 7),
(11, 6),
(12, 6),
(13, 9), (13, 6),
(14, 7),
(15, 4), (15, 5),
(16, 2), (16, 3);

-- Verified Drug Interactions (stored alphabetically per pair; service checks both directions)
INSERT INTO drug_interactions (generic_a, generic_b, severity, explanation, recommendation) VALUES
('Aspirin', 'Warfarin', 'major',
 'Taking Aspirin together with Warfarin strongly increases the risk of serious internal or gastrointestinal bleeding.',
 'Do not combine without direct supervision from a doctor. Consult the pharmacist before proceeding.'),

('Aspirin', 'Ibuprofen', 'major',
 'Ibuprofen can increase stomach ulcer and bleeding risk while also blocking low-dose Aspirin from protecting the heart.',
 'Remove one of these medicines or ask the pharmacist for a safer pain reliever such as Paracetamol.'),

('Ibuprofen', 'Warfarin', 'major',
 'NSAIDs like Ibuprofen irritate the stomach lining and interfere with clotting, creating a high risk of severe bleeding when combined with Warfarin.',
 'Avoid Ibuprofen while taking Warfarin and consult your physician for alternatives.'),

('Clopidogrel', 'Omeprazole', 'major',
 'Omeprazole blocks the liver enzyme needed to activate Clopidogrel, making the blood thinner significantly less effective.',
 'Ask your doctor or pharmacist about switching to a non-interacting acid reducer.'),

('Calcium Carbonate', 'Ciprofloxacin', 'moderate',
 'Calcium binds to Ciprofloxacin in the stomach and prevents your body from properly absorbing the antibiotic.',
 'Avoid taking them together, or separate doses by at least 2 to 6 hours under pharmacist guidance.'),

('Azithromycin', 'Warfarin', 'major',
 'Azithromycin can slow down how the body clears Warfarin, raising blood-thinner levels and increasing bleeding risk.',
 'Consult your prescribing doctor so INR levels can be monitored if both are required.'),

('Ciprofloxacin', 'Warfarin', 'major',
 'Ciprofloxacin can significantly intensify the blood-thinning effect of Warfarin, leading to dangerous bruising or bleeding.',
 'Do not reserve without pharmacist and physician review.'),

('Ciprofloxacin', 'Ibuprofen', 'moderate',
 'Combining fluoroquinolone antibiotics with NSAIDs like Ibuprofen increases the risk of dizziness, tremors, or nervous system irritation.',
 'Speak with the pharmacist about using a different pain reliever during your antibiotic course.'),

('Aspirin', 'Clopidogrel', 'moderate',
 'Taking two antiplatelet medicines together increases the risk of bleeding unless specifically prescribed as dual therapy.',
 'Confirm with your doctor or pharmacist before taking both medicines together.'),

('Paracetamol', 'Warfarin', 'moderate',
 'Repeated high doses of Paracetamol over several days can increase the anticoagulant effect of Warfarin.',
 'Limit Paracetamol dose and inform your pharmacist if you take Warfarin regularly.');
-- Seed Data for GymPulse SaaS
-- Run this in the Supabase SQL Editor after executing schema.sql

-- 1. Insert Trainers
INSERT INTO public.trainers (id, name, specialization, phone, email) VALUES
('a0000000-0000-0000-0000-000000000001', 'Karim Benali', 'Musculation & Force', '+213 555 12 34 56', 'karim.coach@gympulse.dz'),
('a0000000-0000-0000-0000-000000000002', 'Amina Hadj', 'Yoga & Pilates', '+213 555 23 45 67', 'amina.coach@gympulse.dz'),
('a0000000-0000-0000-0000-000000000003', 'Yacine Mebarki', 'HIIT & Spinning', '+213 555 34 56 78', 'yacine.coach@gympulse.dz'),
('a0000000-0000-0000-0000-000000000004', 'Sarah Lahlou', 'Cross-Training & Cardio', '+213 555 45 67 89', 'sarah.coach@gympulse.dz')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Members
INSERT INTO public.members (id, name, age, phone, email, gender, fitness_goal, join_date, trainer_id) VALUES
('b0000000-0000-0000-0000-000000000001', 'Yassine Boualem', 26, '+213 550 11 22 33', 'yassine.boualem@gmail.com', 'male', 'Prise de masse', CURRENT_DATE - INTERVAL '6 months', 'a0000000-0000-0000-0000-000000000001'),
('b0000000-0000-0000-0000-000000000002', 'Inas Soummar', 23, '+213 551 22 33 44', 'inas.soummar@gmail.com', 'female', 'Remise en forme', CURRENT_DATE - INTERVAL '4 months', 'a0000000-0000-0000-0000-000000000002'),
('b0000000-0000-0000-0000-000000000003', 'Sofiane Amrani', 31, '+213 552 33 44 55', 'sofiane.amrani@gmail.com', 'male', 'Perte de poids', CURRENT_DATE - INTERVAL '8 months', 'a0000000-0000-0000-0000-000000000003'),
('b0000000-0000-0000-0000-000000000004', 'Lina Cherif', 28, '+213 553 44 55 66', 'lina.cherif@gmail.com', 'female', 'Souplesse', CURRENT_DATE - INTERVAL '3 months', 'a0000000-0000-0000-0000-000000000002'),
('b0000000-0000-0000-0000-000000000005', 'Mehdi Belkacem', 35, '+213 554 55 66 77', 'mehdi.belkacem@gmail.com', 'male', 'Prise de masse', CURRENT_DATE - INTERVAL '12 months', 'a0000000-0000-0000-0000-000000000001'),
('b0000000-0000-0000-0000-000000000006', 'Nadia Zerrouki', 25, '+213 556 66 77 88', 'nadia.zerrouki@gmail.com', 'female', 'Remise en forme', CURRENT_DATE - INTERVAL '2 months', 'a0000000-0000-0000-0000-000000000004'),
('b0000000-0000-0000-0000-000000000007', 'Walid Mansouri', 29, '+213 557 77 88 99', 'walid.mansouri@gmail.com', 'male', 'Perte de poids', CURRENT_DATE - INTERVAL '5 months', 'a0000000-0000-0000-0000-000000000003')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Subscriptions
INSERT INTO public.subscriptions (member_id, plan, start_date, end_date, price, status, used_sessions, total_sessions) VALUES
('b0000000-0000-0000-0000-000000000001', '3-months', CURRENT_DATE - INTERVAL '1 month', CURRENT_DATE + INTERVAL '60 days', 10000, 'active', 14, 36),
('b0000000-0000-0000-0000-000000000002', 'monthly', CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '15 days', 4000, 'active', 8, null),
('b0000000-0000-0000-0000-000000000003', 'monthly', CURRENT_DATE - INTERVAL '28 days', CURRENT_DATE + INTERVAL '2 days', 4000, 'expiring', 11, 12),
('b0000000-0000-0000-0000-000000000004', '6-months', CURRENT_DATE - INTERVAL '2 months', CURRENT_DATE + INTERVAL '4 months', 18000, 'active', 22, null),
('b0000000-0000-0000-0000-000000000005', 'yearly', CURRENT_DATE - INTERVAL '5 months', CURRENT_DATE + INTERVAL '7 months', 30000, 'active', 55, null),
('b0000000-0000-0000-0000-000000000006', 'monthly', CURRENT_DATE - INTERVAL '35 days', CURRENT_DATE - INTERVAL '5 days', 4000, 'expired', 12, 12),
('b0000000-0000-0000-0000-000000000007', '3-months', CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '80 days', 10000, 'active', 5, 36);

-- 4. Insert Payments
INSERT INTO public.payments (member_id, date, amount, method, description) VALUES
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '1 month', 10000, 'card', 'Abonnement 3 Mois (Trimestre)'),
('b0000000-0000-0000-0000-000000000002', CURRENT_DATE - INTERVAL '15 days', 4000, 'cash', 'Abonnement Mensuel'),
('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - INTERVAL '28 days', 4000, 'cash', 'Abonnement Mensuel'),
('b0000000-0000-0000-0000-000000000004', CURRENT_DATE - INTERVAL '2 months', 18000, 'card', 'Abonnement Semestriel 6 Mois'),
('b0000000-0000-0000-0000-000000000005', CURRENT_DATE - INTERVAL '5 months', 30000, 'card', 'Abonnement Annuel Premium'),
('b0000000-0000-0000-0000-000000000006', CURRENT_DATE - INTERVAL '35 days', 4000, 'cash', 'Abonnement Mensuel'),
('b0000000-0000-0000-0000-000000000007', CURRENT_DATE - INTERVAL '10 days', 10000, 'cash', 'Abonnement 3 Mois (Trimestre)');

-- 5. Insert Attendance Records
INSERT INTO public.attendance (member_id, date, check_in, check_out) VALUES
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE, '08:30:00', '10:00:00'),
('b0000000-0000-0000-0000-000000000002', CURRENT_DATE, '10:15:00', '11:45:00'),
('b0000000-0000-0000-0000-000000000004', CURRENT_DATE, '12:00:00', '13:15:00'),
('b0000000-0000-0000-0000-000000000005', CURRENT_DATE, '17:30:00', '19:00:00'),
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '1 day', '09:00:00', '10:30:00'),
('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - INTERVAL '1 day', '18:00:00', '19:30:00'),
('b0000000-0000-0000-0000-000000000005', CURRENT_DATE - INTERVAL '2 days', '07:30:00', '09:00:00'),
('b0000000-0000-0000-0000-000000000007', CURRENT_DATE - INTERVAL '2 days', '18:15:00', '19:45:00'),
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '3 days', '08:45:00', '10:15:00'),
('b0000000-0000-0000-0000-000000000002', CURRENT_DATE - INTERVAL '3 days', '10:30:00', '12:00:00'),
('b0000000-0000-0000-0000-000000000004', CURRENT_DATE - INTERVAL '4 days', '17:00:00', '18:30:00');

-- 6. Insert Weight History
INSERT INTO public.weight_history (member_id, date, weight) VALUES
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '3 months', 74.0),
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '2 months', 75.5),
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '1 month', 76.8),
('b0000000-0000-0000-0000-000000000001', CURRENT_DATE, 78.2),

('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - INTERVAL '4 months', 92.5),
('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - INTERVAL '2 months', 89.0),
('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - INTERVAL '1 month', 87.2),
('b0000000-0000-0000-0000-000000000003', CURRENT_DATE, 85.0);

-- 7. Insert Notifications
INSERT INTO public.notifications (type, message, date, read) VALUES
('warning', 'L''abonnement de Sofiane Amrani expire dans 2 jours.', CURRENT_DATE, false),
('danger', 'L''abonnement de Nadia Zerrouki a expiré.', CURRENT_DATE - INTERVAL '1 day', false),
('info', 'Planning des cours mis à jour pour la semaine en cours.', CURRENT_DATE - INTERVAL '3 days', true);

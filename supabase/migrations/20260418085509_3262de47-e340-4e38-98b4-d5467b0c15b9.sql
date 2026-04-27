DELETE FROM public.rewards;
INSERT INTO public.rewards (brand_name, title, description, discount_percent, code, min_rank_level, min_hours, partner_color) VALUES
('Zomato', '20% off your next order', 'Refuel after a day of giving back.', 20, 'IMPACTO20', 1, 5, '#e23744'),
('Swiggy', 'Free delivery for a month', 'On us — for showing up.', 100, 'IMPACTO-SWIGGY', 2, 15, '#fc8019'),
('Myntra', '15% off fashion', 'Style that gives back.', 15, 'IMPACTO-MYNTRA', 3, 30, '#ff3f6c'),
('Flipkart', '₹500 off ₹2000+', 'A reward for the relentless.', 25, 'IMPACTO-FK500', 4, 60, '#2874f0'),
('Ola', '5 free rides up to ₹150', 'Get to your next event on us.', 100, 'IMPACTO-RIDE', 2, 20, '#000000'),
('Tata CLiQ', '10% off premium brands', 'Built for the rhythm of doing good.', 10, 'IMPACTO-TATA', 5, 100, '#da1c5c');
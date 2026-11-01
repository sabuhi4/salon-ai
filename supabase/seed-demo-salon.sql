-- Creates the demo salon for an owner account.
-- 1. First create the owner user in Supabase → Authentication → Users → Add user.
-- 2. Replace the email below with that user's email, then run this in the SQL Editor.

with owner as (
  select id from auth.users where email = 'YOUR_EMAIL_HERE'
), salon as (
  insert into public.salons (owner_id, name, address, booking_url, twilio_number, owner_phone, hours, notes)
  select
    owner.id,
    'Demo Salon',
    '123 Main St, Boston, MA 02108',
    'https://example.com/book',
    '+16175550100',
    '+16175550199',
    array['Monday: closed', 'Tuesday–Friday: 10am–7pm', 'Saturday: 9am–5pm', 'Sunday: closed'],
    array['Walk-ins welcome when a stylist is free, but booking is best.', 'Free street parking nearby.', 'Cash and all major cards accepted.']
  from owner
  returning id
)
insert into public.services (salon_id, name, price, minutes)
select salon.id, s.name, s.price, s.minutes
from salon, (values
  ('Women''s haircut', '$65', 60),
  ('Men''s haircut', '$35', 30),
  ('Kids'' haircut (under 12)', '$25', 30),
  ('Blow dry', '$45', 45),
  ('Full color', 'from $120', 120),
  ('Highlights', 'from $150', 150)
) as s(name, price, minutes);

-- Razorpay-ready checkout: booking pricing/payment fields and a payment attempts ledger.
alter table public.bookings add column if not exists departure_slug text;
alter table public.bookings add column if not exists package_name text;
alter table public.bookings add column if not exists price_per_person numeric(12,2);
alter table public.bookings add column if not exists advance_amount numeric(12,2) not null default 2999;
alter table public.bookings add column if not exists currency text not null default 'INR';
alter table public.bookings add column if not exists payment_status text not null default 'awaiting_payment';
alter table public.bookings add column if not exists payment_provider text;
alter table public.bookings add column if not exists payment_order_id text;
alter table public.bookings add column if not exists booking_source text not null default 'team';

update public.bookings set payment_status = case
  when total_amount is not null and paid_amount >= total_amount then 'paid'
  when paid_amount > 0 then 'advance_paid'
  else 'awaiting_payment'
end where booking_source = 'team' and payment_status = 'awaiting_payment';

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider text not null,
  provider_order_id text,
  provider_payment_id text,
  purpose text not null default 'advance',
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  status text not null default 'pending',
  method text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists payments_booking_id_idx on public.payments (booking_id);
create unique index if not exists payments_provider_order_id_idx on public.payments (provider_order_id) where provider_order_id is not null;

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending_payment', 'enquiry', 'confirmed', 'documents_ready', 'completed', 'cancelled'));

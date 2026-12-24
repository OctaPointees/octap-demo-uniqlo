-- The customer can cancel an order before paying it. `cancelled` is final: its stock, points and
-- vouchers go back (src/lib/orders/cancel.ts), and no function here moves it anywhere else.
alter table public.orders drop constraint orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'awaiting_payment', 'paid', 'payment_failed', 'refunded', 'cancelled'));

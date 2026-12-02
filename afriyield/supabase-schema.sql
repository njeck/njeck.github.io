-- AfriYield Phase 2: customer portfolio storage
-- Run in the Supabase SQL editor of YOUR Supabase project after configuring Auth.
-- Registration and password handling are managed by Supabase Auth, not this web app.
-- Each query is restricted by Row Level Security (RLS).
create table if not exists public.portfolio_holdings (
  user_id uuid not null references auth.users(id) on delete cascade,
  holding_id text not null check (char_length(holding_id) between 1 and 100),
  symbol text not null check (char_length(symbol) between 1 and 15),
  company_name text not null check (char_length(company_name) between 1 and 70),
  currency text not null check (currency in ('NGN','XAF','USD','GHS','KES')),
  quantity numeric not null check (quantity > 0 and quantity <= 1000000000),
  cost_per_share numeric not null check (cost_per_share >= 0 and cost_per_share <= 1000000000000),
  reference_price numeric not null check (reference_price >= 0 and reference_price <= 1000000000000),
  updated_at timestamptz not null default now(),
  primary key(user_id,holding_id)
);
alter table public.portfolio_holdings enable row level security;
revoke all on public.portfolio_holdings from anon;
grant select,insert,update,delete on public.portfolio_holdings to authenticated;

drop policy if exists "Portfolio select own" on public.portfolio_holdings;
create policy "Portfolio select own" on public.portfolio_holdings for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "Portfolio insert own" on public.portfolio_holdings;
create policy "Portfolio insert own" on public.portfolio_holdings for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Portfolio update own" on public.portfolio_holdings;
create policy "Portfolio update own" on public.portfolio_holdings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Portfolio delete own" on public.portfolio_holdings;
create policy "Portfolio delete own" on public.portfolio_holdings for delete to authenticated
  using (user_id = (select auth.uid()));

-- Invoker rights and RLS apply. A single RPC transaction replaces the customer's
-- holdings atomically (failures roll back instead of deleting the existing portfolio).
create or replace function public.save_my_portfolio(p_holdings jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  mine uuid := (select auth.uid());
  entry jsonb;
  total integer := 0;
begin
  if mine is null then
    raise exception 'Authentication required';
  end if;
  if jsonb_typeof(p_holdings) <> 'array' or jsonb_array_length(p_holdings) > 100 then
    raise exception 'Expected array of up to 100 holdings';
  end if;
  delete from public.portfolio_holdings where user_id = mine;
  for entry in select value from jsonb_array_elements(p_holdings)
  loop
    if jsonb_typeof(entry) <> 'object' then
      raise exception 'Invalid portfolio entry';
    end if;
    insert into public.portfolio_holdings
      (user_id,holding_id,symbol,company_name,currency,quantity,cost_per_share,reference_price)
    values
      (mine,entry->>'id',entry->>'symbol',entry->>'name',entry->>'currency',
       (entry->>'qty')::numeric,(entry->>'cost')::numeric,(entry->>'current')::numeric);
    total := total + 1;
  end loop;
  return total;
end;
$$;
revoke all on function public.save_my_portfolio(jsonb) from public;
revoke all on function public.save_my_portfolio(jsonb) from anon;
grant execute on function public.save_my_portfolio(jsonb) to authenticated;

-- Security tests to perform before launch:
-- 1. User A cannot SELECT, INSERT, UPDATE, or DELETE User B's holdings.
-- 2. Unauthenticated requests cannot view/modify any holdings.
-- 3. Failed save_my_portfolio calls roll back without erasing prior entries.
-- 4. Confirmed-email auth flow and password reset work for both languages.

-- Kombrio Démo (projet kombrio-demo, séparé de Kombrio) : une « salle » de démo par commercial.
-- Tout l'état fictif est dans une ligne JSON ; les téléphones la lisent toutes les secondes.
create table if not exists public.demo_rooms (
  id text primary key check (id ~ '^[a-z0-9-]{2,20}$'),
  v integer not null default 0,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.demo_rooms enable row level security;
revoke all on public.demo_rooms from anon, authenticated;

create or replace function public.demo_get(p_room text, p_v integer default -1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.demo_rooms;
begin
  select * into r from demo_rooms where id = p_room;
  if not found then
    if (select count(*) from demo_rooms) >= 50 then raise exception 'too many rooms'; end if;
    insert into demo_rooms(id) values (p_room) returning * into r;
  end if;
  if r.v = p_v then return jsonb_build_object('v', r.v); end if;
  return jsonb_build_object('v', r.v, 'state', r.state);
end $$;

create or replace function public.demo_save(p_room text, p_expected integer, p_state jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.demo_rooms;
begin
  if length(p_state::text) > 60000 then raise exception 'too big'; end if;
  update demo_rooms set state = p_state, v = v + 1, updated_at = now()
   where id = p_room and v = p_expected returning * into r;
  if not found then
    select * into r from demo_rooms where id = p_room;
    return jsonb_build_object('conflict', true, 'v', r.v, 'state', r.state);
  end if;
  return jsonb_build_object('v', r.v);
end $$;

revoke all on function public.demo_get(text, integer) from public;
revoke all on function public.demo_save(text, integer, jsonb) from public;
grant execute on function public.demo_get(text, integer) to anon;
grant execute on function public.demo_save(text, integer, jsonb) to anon;
select 'Kombrio Démo : base prête' as resultat;

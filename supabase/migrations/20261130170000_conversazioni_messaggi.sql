-- Ticket 05: Conversazioni e Messaggi dell'Assistente.
-- Il Paziente legge e crea solo le proprie; nessun client modifica né cancella
-- (le Conversazioni sono uno storico). L'Edge Function `assistente` scrive con il
-- JWT del chiamante, quindi vale la stessa RLS.

-- Conversazioni -------------------------------------------------------------------
create table public.conversazioni (
  id            uuid primary key default gen_random_uuid(),
  paziente_id   uuid not null references public.pazienti (id) on delete cascade,
  titolo        text not null check (char_length(titolo) between 1 and 120),
  creata_il     timestamptz not null default now()
);

create index conversazioni_paziente_id_idx on public.conversazioni (paziente_id, creata_il desc);

-- Messaggi --------------------------------------------------------------------------
create table public.messaggi (
  id                      uuid primary key default gen_random_uuid(),
  conversazione_id        uuid not null references public.conversazioni (id) on delete cascade,
  ruolo                   text not null check (ruolo in ('paziente', 'assistente')),
  testo                   text not null check (char_length(testo) between 1 and 8000),
  risposta_di_sicurezza   boolean not null default false,
  -- clock_timestamp(): due Messaggi inseriti in richieste ravvicinate restano ordinati.
  creato_il               timestamptz not null default clock_timestamp()
);

create index messaggi_conversazione_id_idx on public.messaggi (conversazione_id, creato_il);

-- Row Level Security --------------------------------------------------------------
alter table public.conversazioni enable row level security;
alter table public.messaggi      enable row level security;

create policy conversazioni_lettura_propria on public.conversazioni
  for select to authenticated
  using (
    exists (
      select 1 from public.pazienti pa
      where pa.id = conversazioni.paziente_id
        and pa.user_id = (select auth.uid())
    )
  );

create policy conversazioni_inserimento_proprio on public.conversazioni
  for insert to authenticated
  with check (
    exists (
      select 1 from public.pazienti pa
      where pa.id = conversazioni.paziente_id
        and pa.user_id = (select auth.uid())
    )
  );

create policy messaggi_lettura_propria on public.messaggi
  for select to authenticated
  using (
    exists (
      select 1
      from public.conversazioni c
      join public.pazienti pa on pa.id = c.paziente_id
      where c.id = messaggi.conversazione_id
        and pa.user_id = (select auth.uid())
    )
  );

create policy messaggi_inserimento_proprio on public.messaggi
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.conversazioni c
      join public.pazienti pa on pa.id = c.paziente_id
      where c.id = messaggi.conversazione_id
        and pa.user_id = (select auth.uid())
    )
  );

-- Permessi espliciti: solo lettura e inserimento, e solo per gli utenti autenticati.
revoke all on public.conversazioni, public.messaggi from anon, authenticated;
grant select, insert on public.conversazioni, public.messaggi to authenticated;

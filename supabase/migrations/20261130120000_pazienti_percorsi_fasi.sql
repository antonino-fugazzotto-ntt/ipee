-- Ticket 02: Pazienti (con Scheda anagrafica), Percorsi IPEE e Fasi.
-- Nomi in italiano come nel GLOSSARY. L'Operatore di riferimento del Paziente
-- arriva con la tabella `operatori` (ticket 03).

-- Pazienti: 1:1 con l'utente Auth ---------------------------------------------
create table public.pazienti (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references auth.users (id) on delete cascade,
  nome          text not null,
  cognome       text not null,
  data_nascita  date not null,
  email         text not null,
  telefono      text not null,
  citta         text not null,
  creato_il     timestamptz not null default now()
);

comment on table public.pazienti is
  'Paziente dell''Istituto. La Scheda anagrafica sono le colonne nome..citta.';

-- Percorsi IPEE ------------------------------------------------------------------
create table public.percorsi (
  id            uuid primary key default gen_random_uuid(),
  paziente_id   uuid not null references public.pazienti (id) on delete cascade,
  data_inizio   date not null,
  data_fine     date not null,
  creato_il     timestamptz not null default now(),
  constraint percorsi_date_ordinate check (data_fine >= data_inizio)
);

create index percorsi_paziente_id_idx on public.percorsi (paziente_id);

-- Fasi ------------------------------------------------------------------------------
create table public.fasi (
  id            uuid primary key default gen_random_uuid(),
  percorso_id   uuid not null references public.percorsi (id) on delete cascade,
  ordine        integer not null check (ordine >= 1),
  nome          text not null,
  descrizione   text not null,
  data_inizio   date not null,
  data_fine     date not null,
  constraint fasi_date_ordinate check (data_fine >= data_inizio),
  constraint fasi_ordine_unico unique (percorso_id, ordine)
);

-- Row Level Security -------------------------------------------------------------
-- Ogni riga è leggibile solo dal Paziente a cui appartiene; gli anonimi non
-- leggono nulla (nessuna policy per `anon`) e nessun client può scrivere.
alter table public.pazienti enable row level security;
alter table public.percorsi enable row level security;
alter table public.fasi     enable row level security;

create policy pazienti_lettura_propria on public.pazienti
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy percorsi_lettura_propria on public.percorsi
  for select to authenticated
  using (
    exists (
      select 1 from public.pazienti p
      where p.id = percorsi.paziente_id
        and p.user_id = (select auth.uid())
    )
  );

create policy fasi_lettura_propria on public.fasi
  for select to authenticated
  using (
    exists (
      select 1
      from public.percorsi pe
      join public.pazienti pa on pa.id = pe.paziente_id
      where pe.id = fasi.percorso_id
        and pa.user_id = (select auth.uid())
    )
  );

-- Difesa in profondità: oltre all'assenza di policy, i ruoli del client non
-- hanno nemmeno il privilegio di scrivere. Il seed gira come `postgres`.
revoke insert, update, delete, truncate, references, trigger
  on public.pazienti, public.percorsi, public.fasi
  from anon, authenticated;

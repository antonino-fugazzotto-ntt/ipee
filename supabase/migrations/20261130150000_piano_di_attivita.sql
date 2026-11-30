-- Ticket 03: Tecniche espressive, Operatori, Sessioni ed Esercizi (Piano di attività).
-- Nomi in italiano come nel GLOSSARY. Gli `id` di `tecniche_espressive` e `operatori`
-- sono slug testuali stabili: coincidono con quelli di `src/config/equipe.ts` e
-- `src/config/metodo.ts`, che restano la fonte dei contenuti pubblici.

-- Tecniche espressive (catalogo) ------------------------------------------------
create table public.tecniche_espressive (
  id            text primary key check (id ~ '^[a-z0-9-]+$'),
  nome          text not null,
  descrizione   text not null
);

-- Operatori (catalogo) -------------------------------------------------------------
create table public.operatori (
  id            text primary key check (id ~ '^[a-z0-9-]+$'),
  nome          text not null,
  ruolo         text not null,
  tecnica_id    text not null references public.tecniche_espressive (id),
  bio           text not null,
  foto          text not null
);

-- Operatore di riferimento del Paziente (nullable: le righe esistenti non ce l'hanno
-- finché il seed non le aggiorna).
alter table public.pazienti
  add column operatore_id text references public.operatori (id);

create index pazienti_operatore_id_idx on public.pazienti (operatore_id);

-- Sessioni: incontri in Istituto ---------------------------------------------------
create table public.sessioni (
  id              uuid primary key default gen_random_uuid(),
  fase_id         uuid not null references public.fasi (id) on delete cascade,
  inizio          timestamptz not null,
  durata_minuti   integer not null check (durata_minuti > 0),
  luogo           text not null,
  operatore_id    text not null references public.operatori (id),
  tecnica_id      text not null references public.tecniche_espressive (id),
  modalita        text not null check (modalita in ('individuale', 'gruppo')),
  titolo          text not null,
  descrizione     text not null
);

create index sessioni_fase_id_idx on public.sessioni (fase_id);

-- Esercizi: attività in autonomia, con istruzioni passo-passo ------------------------
create table public.esercizi (
  id              uuid primary key default gen_random_uuid(),
  fase_id         uuid not null references public.fasi (id) on delete cascade,
  sessione_id     uuid references public.sessioni (id) on delete set null,
  titolo          text not null,
  obiettivo       text not null,
  materiali       text not null,
  durata_minuti   integer not null check (durata_minuti > 0),
  -- Elenco ordinato di passi: l'ordine dell'array è l'ordine di esecuzione.
  istruzioni      text[] not null check (cardinality(istruzioni) >= 1),
  tecnica_id      text not null references public.tecniche_espressive (id),
  assegnato_il    date not null,
  scadenza        date not null,
  constraint esercizi_date_ordinate check (scadenza >= assegnato_il)
);

create index esercizi_fase_id_idx on public.esercizi (fase_id);
create index esercizi_sessione_id_idx on public.esercizi (sessione_id);

-- Row Level Security -------------------------------------------------------------
alter table public.tecniche_espressive enable row level security;
alter table public.operatori           enable row level security;
alter table public.sessioni            enable row level security;
alter table public.esercizi            enable row level security;

-- Cataloghi: leggibili da ogni utente autenticato, nulla per gli anonimi.
create policy tecniche_espressive_lettura on public.tecniche_espressive
  for select to authenticated
  using (true);

create policy operatori_lettura on public.operatori
  for select to authenticated
  using (true);

-- Sessioni ed Esercizi: solo del Paziente proprietario, risalendo per Fase e Percorso.
create policy sessioni_lettura_propria on public.sessioni
  for select to authenticated
  using (
    exists (
      select 1
      from public.fasi f
      join public.percorsi pe on pe.id = f.percorso_id
      join public.pazienti pa on pa.id = pe.paziente_id
      where f.id = sessioni.fase_id
        and pa.user_id = (select auth.uid())
    )
  );

create policy esercizi_lettura_propria on public.esercizi
  for select to authenticated
  using (
    exists (
      select 1
      from public.fasi f
      join public.percorsi pe on pe.id = f.percorso_id
      join public.pazienti pa on pa.id = pe.paziente_id
      where f.id = esercizi.fase_id
        and pa.user_id = (select auth.uid())
    )
  );

-- Difesa in profondità, come nel ticket 02: nessun client scrive. Il seed gira come `postgres`.
revoke insert, update, delete, truncate, references, trigger
  on public.tecniche_espressive, public.operatori, public.sessioni, public.esercizi
  from anon, authenticated;

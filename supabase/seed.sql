-- Seed idempotente dell'Istituto Aurora (fittizio).
--
-- * Due Pazienti fittizi con account Auth email/password (credenziali demo,
--   mostrate sulla pagina di accesso): giulia.demo@ e marco.demo@istitutoaurora.example.
-- * Un Percorso IPEE di 112 giorni (16 settimane) per ciascuno, in 4 Fasi.
--   Giulia è all'inizio (giorno 8, Accoglienza), Marco a metà (giorno 57, Laboratori espressivi).
-- * Tutte le date sono relative a current_date: rieseguire il seed le riancora a oggi
--   e lascia intatti gli account Auth. UUID fissi, nessun duplicato.

-- Account Auth -----------------------------------------------------------------
-- I campi token a stringa vuota (non NULL) servono a GoTrue per leggere la riga.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000'::uuid, u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt(u.password, extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb, '{}'::jsonb, now(), now(),
  '', '', '', '', '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'giulia.demo@istitutoaurora.example', 'aurora-giulia-2026'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'marco.demo@istitutoaurora.example',  'aurora-marco-2026')
) as u (id, email, password)
on conflict (id) do nothing;

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id::text, u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true, 'phone_verified', false),
  'email', now(), now(), now()
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'giulia.demo@istitutoaurora.example'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'marco.demo@istitutoaurora.example')
) as u (id, email)
on conflict (provider_id, provider) do nothing;

-- Pazienti (Scheda anagrafica) ---------------------------------------------------
insert into public.pazienti (id, user_id, nome, cognome, data_nascita, email, telefono, citta)
values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   'Giulia', 'Ferrante', date '1994-03-12', 'giulia.demo@istitutoaurora.example', '+39 333 000 0101', 'Roma'),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
   'Marco', 'Bellini', date '1987-09-04', 'marco.demo@istitutoaurora.example', '+39 333 000 0102', 'Tivoli')
on conflict (id) do update set
  nome = excluded.nome,
  cognome = excluded.cognome,
  data_nascita = excluded.data_nascita,
  email = excluded.email,
  telefono = excluded.telefono,
  citta = excluded.citta;

-- Percorsi IPEE: 112 giorni (data_fine = inizio + 111) ---------------------------
-- Giulia è al giorno 8 (inizio 7 giorni fa), Marco al giorno 57 (inizio 56 giorni fa).
insert into public.percorsi (id, paziente_id, data_inizio, data_fine)
values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001',
   current_date - 7,  current_date - 7  + 111),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002',
   current_date - 56, current_date - 56 + 111)
on conflict (id) do update set
  data_inizio = excluded.data_inizio,
  data_fine = excluded.data_fine;

-- Le 4 Fasi standard, con scostamenti in giorni dall'inizio del Percorso ---------
-- Id fisso per Fase: d0000000-...-0000000000NF (N = Paziente 1 o 2, F = ordine).
insert into public.fasi (id, percorso_id, ordine, nome, descrizione, data_inizio, data_fine)
select
  format('d0000000-0000-4000-8000-%s', lpad((sel.n * 10 + f.ordine)::text, 12, '0'))::uuid,
  p.id, f.ordine, f.nome, f.descrizione,
  p.data_inizio + f.da, p.data_inizio + f.a
from (values
  (1, 'c0000000-0000-4000-8000-000000000001'::uuid),
  (2, 'c0000000-0000-4000-8000-000000000002'::uuid)
) as sel (n, percorso_id)
join public.percorsi p on p.id = sel.percorso_id
cross join (values
  (1, 'Accoglienza',
      'Ci conosciamo: raccontiamo le aspettative, visitiamo gli spazi e proviamo i primi linguaggi espressivi senza alcuna pressione.',
      0, 20),
  (2, 'Laboratori espressivi',
      'Il cuore del Percorso: Sessioni individuali e di gruppo con arte, musica, teatro e scrittura, alternate a Esercizi da svolgere in autonomia.',
      21, 76),
  (3, 'Consolidamento',
      'Riprendiamo ciò che è emerso nei Laboratori e lo portiamo nella vita di ogni giorno, scegliendo insieme gli Esercizi che funzionano meglio.',
      77, 97),
  (4, 'Chiusura',
      'Ripercorriamo il cammino fatto, salutiamo il gruppo e definiamo come proseguire in autonomia.',
      98, 111)
) as f (ordine, nome, descrizione, da, a)
on conflict (id) do update set
  ordine = excluded.ordine,
  nome = excluded.nome,
  descrizione = excluded.descrizione,
  data_inizio = excluded.data_inizio,
  data_fine = excluded.data_fine;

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

-- Catalogo dell'Istituto: Tecniche espressive e Operatori ----------------------------
-- Stessi id (slug), nomi, ruoli e testi di src/config/metodo.ts e src/config/equipe.ts
-- (li tiene allineati tests/seed-catalogo.test.ts).
insert into public.tecniche_espressive (id, nome, descrizione)
values
  ('arte', 'Arte e disegno', 'Si parte dal gesto, non dal risultato: una macchia di colore, una linea tracciata a occhi chiusi, un pezzo di argilla che prende forma sotto le dita. Non serve saper disegnare, serve avere voglia di guardare che cosa succede.'),
  ('musica', 'Musica e ritmo', 'Si comincia dal respiro e dai passi, poi dal tamburo e dal pianoforte. Il ritmo condiviso mette tutti sullo stesso piano e permette di entrare in relazione prima ancora di parlare. Nessuna preparazione musicale richiesta.'),
  ('teatro', 'Teatro e drammatizzazione', 'Il palcoscenico dell''Istituto è un luogo dove sbagliare è permesso. Con giochi di ruolo, improvvisazioni e piccole scene si prova a dire in un altro modo ciò che di solito resta fermo, protetti dalla cornice del gioco.'),
  ('scrittura', 'Scrittura espressiva', 'Un quaderno, una penna, dieci minuti. Si scrive di getto, senza correggere e senza dover mostrare nulla a nessuno. Poi, se si vuole, si rilegge insieme all''Operatore e si sceglie una frase da tenere.')
on conflict (id) do update set
  nome = excluded.nome,
  descrizione = excluded.descrizione;

insert into public.operatori (id, nome, ruolo, tecnica_id, bio, foto)
values
  ('elena-rinaldi', 'Elena Rinaldi', 'Direttrice e coordinatrice dei Percorsi IPEE', 'scrittura', 'Psicologa, ha fondato l''Istituto Aurora. Segue la costruzione di ogni Percorso IPEE e conduce le Sessioni di scrittura espressiva, convinta che una frase scritta piano valga più di cento dette in fretta.', 'scrittura'),
  ('matteo-bellandi', 'Matteo Bellandi', 'Operatore espressivo', 'arte', 'Pittore ed educatore, lavora con colore, segno e collage. Nelle sue Sessioni non conta saper disegnare: conta il gesto, e quello che il gesto lascia sulla carta.', 'mani-colore'),
  ('chiara-sorrentino', 'Chiara Sorrentino', 'Operatrice espressiva', 'musica', 'Musicista e pianista, conduce Sessioni di musica e ritmo individuali e di gruppo. Parte dall''ascolto del respiro e dei passi, per arrivare a un suono che appartiene a chi lo produce.', 'pianoforte'),
  ('davide-ferraresi', 'Davide Ferraresi', 'Operatore espressivo', 'teatro', 'Attore e regista, guida i gruppi di teatro e drammatizzazione. Costruisce con pazienza uno spazio in cui provare un gesto nuovo, una voce diversa, senza il peso di dover essere bravi.', 'teatro'),
  ('nadia-oliveri', 'Nadia Oliveri', 'Operatrice espressiva e psicologa', 'arte', 'Si occupa del lavoro sulla materia: argilla, carta, tessuti. Affianca Matteo nei gruppi di arte e disegno e cura gli Esercizi da svolgere a casa con carta e matite.', 'argilla'),
  ('tommaso-vitale', 'Tommaso Vitale', 'Operatore espressivo ed educatore', 'musica', 'Percussionista, conduce le Sessioni di ritmo con tamburi e strumenti semplici. Lavora spesso con gruppi di adolescenti e giovani adulti, dove il ritmo comune rompe il ghiaccio più in fretta delle parole.', 'tamburo')
on conflict (id) do update set
  nome = excluded.nome,
  ruolo = excluded.ruolo,
  tecnica_id = excluded.tecnica_id,
  bio = excluded.bio,
  foto = excluded.foto;

-- Pazienti (Scheda anagrafica) ---------------------------------------------------
insert into public.pazienti (id, user_id, nome, cognome, data_nascita, email, telefono, citta, operatore_id)
values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   'Giulia', 'Ferrante', date '1994-03-12', 'giulia.demo@istitutoaurora.example', '+39 333 000 0101', 'Roma',
   'elena-rinaldi'),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
   'Marco', 'Bellini', date '1987-09-04', 'marco.demo@istitutoaurora.example', '+39 333 000 0102', 'Tivoli',
   'matteo-bellandi')
on conflict (id) do update set
  nome = excluded.nome,
  cognome = excluded.cognome,
  data_nascita = excluded.data_nascita,
  email = excluded.email,
  telefono = excluded.telefono,
  citta = excluded.citta,
  operatore_id = excluded.operatore_id;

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

-- Sessioni: 12 per Paziente, distribuite nelle 4 Fasi --------------------------------
-- Id fisso: e0000000-0000-4000-8000-0000000000NKK (N = Paziente, KK = numero progressivo).
-- Il giorno è lo scostamento in giorni dall'inizio del Percorso (e quindi dalla Fase),
-- l'ora è quella di Roma. Un solo statement: aggiorna le righe del seed e toglie quelle che
-- non ne fanno più parte, così il seed resta idempotente anche se cambia.
-- Giulia (oggi = giorno 8): le prime due Sessioni sono passate, la terza è fra due giorni.
-- Marco (oggi = giorno 57): la Sessione dell'argilla è fra due giorni.
with s (n, k, giorno, ora, durata, luogo, operatore_id, modalita, titolo, descrizione) as (
  values
    (1, 1, 1, time '10:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Colloquio di accoglienza',
     'Ci conosciamo con calma: raccontiamo che cosa ti ha portato all''Istituto e che cosa speri di trovare nel Percorso, e visitiamo insieme gli spazi. Non c''è nulla da preparare.'),
    (1, 2, 4, time '15:00', 60, 'Laboratorio Colori', 'matteo-bellandi', 'individuale', 'Primo incontro con il colore',
     'Un primo incontro, da soli con l''Operatore, con colori e carta: si prova a lasciare un segno senza preoccuparsi del risultato.'),
    (1, 3, 9, time '16:00', 60, 'Sala Musica', 'chiara-sorrentino', 'individuale', 'Il respiro e il ritmo',
     'Si parte dal respiro e dai passi per trovare un ritmo proprio, poi lo si traduce in suono con strumenti semplici. Nessuna preparazione musicale richiesta.'),
    (1, 4, 13, time '17:00', 90, 'Palcoscenico', 'davide-ferraresi', 'gruppo', 'Giochi di presenza',
     'Giochi di presenza e di sguardo per conoscere il gruppo e abituarsi allo spazio del palcoscenico, senza dover recitare nulla.'),
    (1, 5, 18, time '11:00', 45, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Il punto sull''Accoglienza',
     'Un colloquio per fare il punto sui primi incontri: che cosa ti ha fatto stare bene, che cosa è stato faticoso, che cosa vuoi portare nei Laboratori.'),
    (1, 6, 23, time '17:00', 90, 'Laboratorio Colori', 'matteo-bellandi', 'gruppo', 'Macchie di colore',
     'Laboratorio di gruppo con acquerelli e pastelli: si danno colori alle emozioni e si guardano insieme le macchie nate sul foglio, senza interpretarle.'),
    (1, 7, 30, time '16:30', 90, 'Sala Musica', 'tommaso-vitale', 'gruppo', 'Il ritmo che ci unisce',
     'Tamburi e strumenti semplici in cerchio: ognuno propone un ritmo e il gruppo lo accoglie, finché nasce un suono condiviso.'),
    (1, 8, 37, time '15:00', 60, 'Sala Musica', 'chiara-sorrentino', 'individuale', 'La mia colonna sonora',
     'Si ascolta e si sceglie un brano che dice qualcosa di sé, poi lo si accompagna con la voce o con uno strumento a propria scelta.'),
    (1, 9, 44, time '17:00', 90, 'Palcoscenico', 'davide-ferraresi', 'gruppo', 'Improvvisare una scena',
     'Piccole improvvisazioni a coppie e in gruppo: si prova a dire in un altro modo qualcosa di quotidiano, protetti dalla cornice del gioco.'),
    (1, 10, 58, time '11:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Lettere mai spedite',
     'Sessione individuale di scrittura espressiva: si scrive una lettera che non verrà spedita e, se si vuole, si sceglie una frase da tenere.'),
    (1, 11, 80, time '17:00', 90, 'Laboratorio Colori', 'nadia-oliveri', 'gruppo', 'Il quaderno dei segni',
     'Si rileggono i segni e i disegni raccolti nei Laboratori e si compone un quaderno personale da portare con sé dopo il Percorso.'),
    (1, 12, 102, time '11:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Il cammino fatto',
     'Ripercorriamo il cammino fatto: che cosa è cambiato, quali Esercizi vuoi continuare da solo e come restare in contatto con l''Istituto.'),
    (2, 1, 2, time '10:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Colloquio di accoglienza',
     'Ci conosciamo con calma: raccontiamo che cosa ti ha portato all''Istituto e che cosa speri di trovare nel Percorso, e visitiamo insieme gli spazi. Non c''è nulla da preparare.'),
    (2, 2, 9, time '16:30', 90, 'Sala Musica', 'tommaso-vitale', 'gruppo', 'Primo ritmo insieme',
     'Un primo ritmo in cerchio, con tamburi e percussioni semplici, per conoscere il gruppo suonando prima ancora di parlare.'),
    (2, 3, 16, time '17:00', 90, 'Palcoscenico', 'davide-ferraresi', 'gruppo', 'Giochi di presenza',
     'Giochi di presenza e di sguardo per conoscere il gruppo e abituarsi allo spazio del palcoscenico, senza dover recitare nulla.'),
    (2, 4, 24, time '17:00', 90, 'Laboratorio Colori', 'matteo-bellandi', 'gruppo', 'Macchie di colore',
     'Laboratorio di gruppo con acquerelli e pastelli: si danno colori alle emozioni e si guardano insieme le macchie nate sul foglio, senza interpretarle.'),
    (2, 5, 33, time '17:00', 90, 'Palcoscenico', 'davide-ferraresi', 'gruppo', 'Il corpo racconta',
     'Esercizi di movimento e di voce in gruppo: si ascolta come il corpo racconta ciò che le parole non dicono, con il ritmo che sente proprio.'),
    (2, 6, 41, time '11:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Scrivere senza correggere',
     'Sessione individuale di scrittura di getto: dieci minuti per scrivere senza correggere, poi eventualmente una rilettura insieme all''Operatore.'),
    (2, 7, 49, time '15:00', 60, 'Sala Musica', 'chiara-sorrentino', 'individuale', 'Ritmo e respiro',
     'Sessione individuale al pianoforte e con le percussioni: si lavora sulla corrispondenza tra respiro, ritmo e suono.'),
    (2, 8, 54, time '17:00', 90, 'Palcoscenico', 'davide-ferraresi', 'gruppo', 'Maschere e voci',
     'Con maschere neutre e voci diverse il gruppo esplora come cambia il modo di stare in scena quando si cambia espressione.'),
    (2, 9, 58, time '17:00', 90, 'Laboratorio Colori', 'nadia-oliveri', 'gruppo', 'Argilla: dare forma a un pensiero',
     'Laboratorio di gruppo sulla materia: l''argilla passa tra le mani e prende la forma di un pensiero, senza fretta e senza giudizio.'),
    (2, 10, 65, time '11:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Lettere mai spedite',
     'Sessione individuale di scrittura espressiva: si scrive una lettera che non verrà spedita e, se si vuole, si sceglie una frase da tenere.'),
    (2, 11, 85, time '15:00', 60, 'Sala Musica', 'chiara-sorrentino', 'individuale', 'Portare con me ciò che funziona',
     'Si sceglie insieme quali Esercizi e quali ritmi funzionano di più e si prepara il modo di portarli nella vita di ogni giorno.'),
    (2, 12, 104, time '11:00', 60, 'Sala Quaderni', 'elena-rinaldi', 'individuale', 'Il cammino fatto',
     'Ripercorriamo il cammino fatto: che cosa è cambiato, quali Esercizi vuoi continuare da solo e come restare in contatto con l''Istituto.')
),
righe as (
  select
    format('e0000000-0000-4000-8000-%s', lpad((s.n * 100 + s.k)::text, 12, '0'))::uuid as id,
    f.id as fase_id,
    ((p.data_inizio + s.giorno) + s.ora) at time zone 'Europe/Rome' as inizio,
    s.durata, s.luogo, s.operatore_id, o.tecnica_id, s.modalita, s.titolo, s.descrizione
  from s
  join public.percorsi p on p.id = format('c0000000-0000-4000-8000-%s', lpad(s.n::text, 12, '0'))::uuid
  join public.fasi f on f.percorso_id = p.id
    and p.data_inizio + s.giorno between f.data_inizio and f.data_fine
  join public.operatori o on o.id = s.operatore_id
),
upsert as (
  insert into public.sessioni
    (id, fase_id, inizio, durata_minuti, luogo, operatore_id, tecnica_id, modalita, titolo, descrizione)
  select id, fase_id, inizio, durata, luogo, operatore_id, tecnica_id, modalita, titolo, descrizione
  from righe
  on conflict (id) do update set
    fase_id = excluded.fase_id,
    inizio = excluded.inizio,
    durata_minuti = excluded.durata_minuti,
    luogo = excluded.luogo,
    operatore_id = excluded.operatore_id,
    tecnica_id = excluded.tecnica_id,
    modalita = excluded.modalita,
    titolo = excluded.titolo,
    descrizione = excluded.descrizione
)
delete from public.sessioni where id not in (select id from righe);

-- Esercizi: 8 per Paziente, ciascuno legato alla Sessione da cui nasce ----------------
-- Id fisso: f0000000-0000-4000-8000-0000000000NKK. L'Esercizio appartiene alla Fase del
-- giorno di assegnazione; "da" e "a" sono scostamenti in giorni dall'inizio del Percorso.
-- Giulia ha in corso "Una linea al giorno"; Marco "Specchio e maschera" (l'Esercizio
-- precedente è scaduto ieri, il successivo parte fra due giorni).
with m (chiave, titolo, tecnica_id, durata, obiettivo, materiali, istruzioni) as (
  values
    ('quaderno', 'Il quaderno dei tre pensieri', 'scrittura', 10,
     'Prendere l''abitudine di fermarsi qualche minuto al giorno e dare un nome, senza giudicarli, a ciò che si ha in testa.',
     'Un quaderno e una penna',
     array[
      'Scegli un momento tranquillo della giornata, sempre lo stesso se puoi: dopo cena o appena prima di dormire vanno bene.',
      'Apri il quaderno, scrivi la data in alto e imposta un timer di dieci minuti.',
      'Scrivi tre pensieri che ti hanno attraversato oggi, uno per riga, così come vengono. Possono essere piccoli o strani: non devono avere un senso.',
      'Accanto a ciascun pensiero scrivi una sola parola che dica come lo senti nel corpo, per esempio «leggero», «stretto», «caldo».',
      'Rileggi senza correggere nulla e chiudi il quaderno. Se un pensiero ti pesa, segnalo con un asterisco: lo porterai alla prossima Sessione.'
    ]::text[]),
    ('linea', 'Una linea al giorno', 'arte', 10,
     'Avvicinarsi al foglio senza l''ansia del risultato, lasciando che sia la mano a muoversi.',
     'Fogli bianchi e una matita o un pennarello',
     array[
      'Metti sul tavolo un foglio bianco e una matita; siediti comodo, con i piedi ben appoggiati a terra.',
      'Chiudi gli occhi per qualche respiro e appoggia la punta della matita sul foglio.',
      'Con gli occhi ancora chiusi, traccia una linea continua e lenta per circa un minuto: non cercare di disegnare qualcosa.',
      'Apri gli occhi e guarda la linea per un momento. Poi, con un tratto o un colore diverso, aggiungi un''altra linea che dialoghi con la prima.',
      'Scrivi in un angolo la data e una parola che descrive come ti sentivi mentre disegnavi. Conserva il foglio: lo guarderemo insieme.'
    ]::text[]),
    ('ascolto', 'Tre minuti di ascolto', 'musica', 10,
     'Allenare l''attenzione ai suoni e al respiro per arrivare più presenti alle Sessioni di musica.',
     'Un luogo silenzioso e un timer',
     array[
      'Siediti in un posto dove nessuno ti interromperà e imposta un timer di tre minuti.',
      'Chiudi gli occhi e ascolta i suoni intorno a te: prima i più lontani, poi quelli vicini, infine quelli dentro di te, come il respiro.',
      'Segui il respiro senza cambiarlo e, se ti va, batti piano il suo ritmo con un dito sul ginocchio.',
      'Quando suona il timer, riapri gli occhi e annota su un foglio tre suoni che hai notato.',
      'Ripeti per tre giorni, a orari diversi, e osserva se i suoni che noti cambiano.'
    ]::text[]),
    ('gesto', 'Il gesto del mattino', 'teatro', 10,
     'Dare al corpo un piccolo spazio espressivo quotidiano, prima di lavorare in gruppo.',
     'Uno spazio libero di due passi per due, uno specchio (facoltativo)',
     array[
      'Appena alzato scegli un punto della casa dove hai un po'' di spazio e resta in piedi, con le gambe appena aperte.',
      'Fai tre respiri lenti, lasciando cadere le spalle a ogni espirazione.',
      'Inventa un gesto semplice che dica «buongiorno» (alzare le braccia, aprire le mani, fare un passo avanti): non deve essere bello, solo tuo.',
      'Ripeti il gesto cinque volte, ogni volta un po'' più ampio o un po'' più piccolo, e nota quale versione ti somiglia di più.',
      'Chiudi con un respiro e porta con te quel gesto per la giornata: puoi rifarlo con la mente quando senti di averne bisogno.'
    ]::text[]),
    ('macchie', 'Macchie di colore', 'arte', 20,
     'Dare un colore a ciò che si prova e osservarne la forma, senza dover spiegare nulla.',
     'Acquerelli o pastelli, fogli spessi, un pennello e un bicchiere d''acqua',
     array[
      'Prepara i colori e un foglio spesso; se usi gli acquerelli, bagna leggermente la carta con il pennello.',
      'Pensa a come ti senti adesso e scegli un colore che, senza una ragione precisa, gli somiglia.',
      'Stendi il colore sul foglio con gesti ampi, poi aggiungi un secondo colore che rappresenta ciò che vorresti sentire.',
      'Lascia che i due colori si incontrino e si mescolino, senza intervenire per correggerli.',
      'Quando il foglio è asciutto, guardalo da lontano e dagli un titolo di poche parole.',
      'Porta il foglio alla prossima Sessione, se ti va: non devi spiegarlo, ci basta guardarlo insieme.'
    ]::text[]),
    ('passi', 'Il ritmo dei miei passi', 'musica', 15,
     'Riconoscere il proprio ritmo naturale e giocare a cambiarlo, per sentirlo come una risorsa.',
     'Scarpe comode e un percorso di dieci minuti a piedi',
     array[
      'Esci a fare una breve camminata in un luogo tranquillo, senza cuffie e senza il telefono in mano.',
      'Per il primo minuto ascolta soltanto il suono dei tuoi passi e conta mentalmente: 1-2, 1-2.',
      'Poi rallenta con gradualità, finché ti sembra quasi di fermarti, e nota che cosa cambia nel respiro.',
      'Accelera fino a un passo svelto, senza fatica, e nota di nuovo che cosa cambia.',
      'Torna al passo che senti più tuo e cammina così per qualche minuto.',
      'A casa annota in due righe quale ritmo ti è sembrato più naturale e se lo associ a un ricordo o a un''emozione.'
    ]::text[]),
    ('voce', 'Una voce diversa', 'teatro', 15,
     'Sperimentare con la voce, in uno spazio protetto, tonalità e volumi che di solito non usiamo.',
     'Una stanza in cui parlare ad alta voce senza disturbare e un breve testo a scelta',
     array[
      'Scegli una frase breve (una poesia, il testo di una canzone o una frase tua) e leggila una volta con la tua voce di tutti i giorni.',
      'Rileggila sottovoce, come se confidassi un segreto a una persona vicina.',
      'Rileggila come se dovessi farti sentire in una sala grande, senza urlare: alza il volume restando rilassato.',
      'Scegli un''altra «voce» (calma, ironica, decisa) e leggi la frase una quarta volta.',
      'Annota nel quaderno quale voce ti è sembrata più comoda e quale più sorprendente.'
    ]::text[]),
    ('lettera', 'Una lettera mai spedita', 'scrittura', 20,
     'Dare parole a qualcosa che è rimasto non detto, sapendo che nessuno la leggerà se non vuoi.',
     'Fogli o quaderno, una penna, una busta (facoltativa)',
     array[
      'Pensa a una persona, a un luogo o a un periodo della tua vita a cui avresti qualcosa da dire. Se è la prima volta, scegli qualcosa di leggero.',
      'Comincia con «Caro» o «Cara» e scrivi senza fermarti per quindici minuti, anche se le frasi ti sembrano disordinate.',
      'Non correggere e non cancellare: se non sai cosa scrivere, ripeti l''ultima parola finché ne arriva un''altra.',
      'Quando il tempo è finito, firma e rileggi la lettera una volta, a voce bassa.',
      'Decidi tu cosa farne: tenerla, chiuderla in una busta o strapparla. Non devi mostrarla a nessuno.',
      'Se mentre scrivi emerge qualcosa che ti pesa, fermati, respira e portalo alla prossima Sessione: ci fa piacere ascoltarlo con te.'
    ]::text[]),
    ('specchio', 'Specchio e maschera', 'teatro', 15,
     'Esplorare con il volto e con il corpo espressioni diverse, per scoprire quanto è ampio il proprio repertorio.',
     'Uno specchio, un foglio e una matita',
     array[
      'Mettiti davanti a uno specchio, a una distanza che ti permetta di vedere il volto e le spalle.',
      'Rilassa il viso con qualche respiro e osserva la tua espressione neutra, senza giudicarla.',
      'Prova a «indossare» tre espressioni, una alla volta (sorpresa, serietà, allegria), mantenendole per qualche secondo.',
      'Per ciascuna nota che cosa fa il resto del corpo: le spalle, le mani, il respiro.',
      'Torna all''espressione neutra e scuoti le mani per lasciar andare ciò che hai fatto.',
      'Sul foglio annota quale espressione ti è risultata più facile e quale più difficile: ne parleremo in gruppo.'
    ]::text[]),
    ('argilla', 'Un pensiero tra le mani', 'arte', 20,
     'Dare forma con le mani a un pensiero o a un''emozione, osservando il processo più del risultato.',
     'Argilla autoindurente o pasta modellabile e un piano di lavoro pulito',
     array[
      'Prepara il piano di lavoro e prendi un pezzo di argilla grande quanto un pugno.',
      'Per un minuto scalda l''argilla tra le mani, premendola e rotolandola senza un''idea precisa.',
      'Pensa a una parola che in questi giorni ti accompagna e prova a darle una forma, anche astratta.',
      'Lavora la forma per dieci minuti: aggiungi, togli, liscia. Non serve che sia riconoscibile.',
      'Appoggia l''oggetto davanti a te e guardalo da più lati; poi, se vuoi, schiaccialo e ricomincia con un''altra forma.',
      'Lascialo asciugare e portalo alla Sessione successiva, se ti fa piacere.'
    ]::text[])
),
e (n, k, modello, sessione_k, da, a) as (
  values
    (1, 1, 'quaderno', 1, 1, 6),
    (1, 2, 'linea', 2, 4, 10),
    (1, 3, 'ascolto', 3, 9, 16),
    (1, 4, 'gesto', 4, 13, 20),
    (1, 5, 'macchie', 6, 23, 30),
    (1, 6, 'passi', 7, 30, 37),
    (1, 7, 'voce', 9, 44, 51),
    (1, 8, 'lettera', 10, 58, 65),
    (2, 1, 'quaderno', 1, 2, 8),
    (2, 2, 'passi', 2, 9, 15),
    (2, 3, 'macchie', 4, 24, 31),
    (2, 4, 'voce', 5, 33, 40),
    (2, 5, 'lettera', 6, 41, 48),
    (2, 6, 'ascolto', 7, 49, 55),
    (2, 7, 'specchio', 8, 54, 62),
    (2, 8, 'argilla', 9, 58, 65)
),
righe as (
  select
    format('f0000000-0000-4000-8000-%s', lpad((e.n * 100 + e.k)::text, 12, '0'))::uuid as id,
    f.id as fase_id,
    format('e0000000-0000-4000-8000-%s', lpad((e.n * 100 + e.sessione_k)::text, 12, '0'))::uuid as sessione_id,
    m.titolo, m.obiettivo, m.materiali, m.durata, m.istruzioni, m.tecnica_id,
    p.data_inizio + e.da as assegnato_il,
    p.data_inizio + e.a as scadenza
  from e
  join m on m.chiave = e.modello
  join public.percorsi p on p.id = format('c0000000-0000-4000-8000-%s', lpad(e.n::text, 12, '0'))::uuid
  join public.fasi f on f.percorso_id = p.id
    and p.data_inizio + e.da between f.data_inizio and f.data_fine
),
upsert as (
  insert into public.esercizi
    (id, fase_id, sessione_id, titolo, obiettivo, materiali, durata_minuti, istruzioni, tecnica_id, assegnato_il, scadenza)
  select id, fase_id, sessione_id, titolo, obiettivo, materiali, durata, istruzioni, tecnica_id, assegnato_il, scadenza
  from righe
  on conflict (id) do update set
    fase_id = excluded.fase_id,
    sessione_id = excluded.sessione_id,
    titolo = excluded.titolo,
    obiettivo = excluded.obiettivo,
    materiali = excluded.materiali,
    durata_minuti = excluded.durata_minuti,
    istruzioni = excluded.istruzioni,
    tecnica_id = excluded.tecnica_id,
    assegnato_il = excluded.assegnato_il,
    scadenza = excluded.scadenza
)
delete from public.esercizi where id not in (select id from righe);

-- Ticket 05: i test RLS creano Conversazioni di prova che nessun client può cancellare
-- (titolo con il prefisso "[test-rls]"): il seed le ripulisce a ogni `npm run reseed`.
delete from public.conversazioni where titolo like '[test-rls]%';

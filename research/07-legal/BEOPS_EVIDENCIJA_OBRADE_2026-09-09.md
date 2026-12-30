# BEOPS — Evidencija radnji obrade i javno obaveštenje
# BEOPS — Record of processing activities and public notice

**Verzija / Version:** 1 · **Datum / Date:** 2026-09-09 · **Status:** važeći dokument / in force

Ovaj dokument zatvara E-013 zajedno sa `research/RETENTION.json`. Do danas je zapis sadržao naslove
vesti bez pisanog pravila o roku čuvanja i bez zapisane evidencije obrade. Oba sada postoje.
*This document closes E-013 together with `research/RETENTION.json`. Until today the record held news
headlines with no written retention rule and no written record of processing. Both now exist.*

> **Nije pravni savet.** Ovo je pravno čitanje autora, ne mišljenje advokata. Pisma A i D (u
> `research/07-legal/`) treba da prođu kroz advokata pre slanja.
> *Not legal advice. This is the authors' own legal reading, not a lawyer's opinion.*

---

## SRPSKI

### 1 · Rukovalac

Doc. dr Semir Poturak i prof. dr Darinka Golubović Matić, kao autori naučnog rada pripremljenog za
konferenciju *Creating sustainable commUNiTy* (Univerzitet Union — Nikola Tesla, 25. septembar 2026).
Obrada se vrši na sopstvenoj opremi autora, nije komercijalna, i **ne vrši se u ime univerziteta niti
ga obavezuje**. Kontakt za sva pitanja i prigovore: **beops.povratne@gmail.com** *[ranija lična adresa autora uklonjena — vidi Izmenu 3]*.

### 2 · Svrha obrade

Naučno istraživanje: izgradnja i provera zapisa gradskih podataka u kojem svaka vrednost nosi svoj
izvor, tri vremena, jedinicu, jedno od pet evidencijskih stanja i uhvaćenu dozvolu koja je čitanje
dopustila. Sloj vesti postoji da bi se ono što je objavljeno moglo postaviti pored onoga što je
izmereno istog dana. Nema druge svrhe, nema profilisanja, nema ciljanja, nema donošenja odluka o
pojedincima.

### 3 — Pravni osnov

- **Član 12 stav 1 tačka 6** ZZPL — zakonitost obrade. Osnov je **legitimni interes** dokumentovanja i analize javnih informacija o gradu za potrebe informisanja javnosti, pri čemu obrada minimalno zadire u privatnost lica jer se odnose na već javno objavljene novinske vesti i preuzimaju se isključivo kao kratki metapodaci (naslov).
- **Član 88** ZZPL — odstupanja za potrebe naučnog izražavanja. Obrada se vrši u svrhe naučnog izražavanja, uz zaštitu slobode izražavanja i informisanja.
- **Član 92** ZZPL pruža okvir zaštitnih mera, a ne samostalan osnov obrade.
- Naslov, link i vreme objave koriste se u obimu kratkog citata (**član 49** Zakona o autorskom i
  srodnim pravima); službeni materijali su van autorskopravne zaštite (**član 6 stav 2**). Srbija
  **nema izuzetak za rudarenje teksta i podataka** i ovaj rad se ni u jednom delu na njega ne
  oslanja.

### 4 · Kategorije lica i podataka

| Kategorija lica | Podaci koji se obrađuju | Šta se **ne** obrađuje |
|---|---|---|
| Lica imenovana u objavljenom naslovu beogradskog medija — pretežno nosioci javnih funkcija | ime i funkcija onako kako stoje u naslovu; link na objavu; vreme objave; vreme prijema | telo teksta, fotografije, kontakt podaci, adrese, identifikacioni brojevi, lokacija, bilo koji posebno osetljiv podatak |

Nema kamera. Nema podataka o zdravlju, veroispovesti, političkom opredeljenju, seksualnoj
orijentaciji, članstvu u sindikatu ni bilo koje druge posebne kategorije. Nema podataka o deci.
Nema podataka o pojedincima izvan onoga što je medij sam objavio kao naslov.

### 5 · Zaštitne mere (član 92)

1. **Minimizacija izdvajanjem.** Sistem tehnički prima celokupan XML/RSS mrežni odgovor izvora koji može sadržati sažetke vesti (što se hešira, a kasnije u skladu sa R2 briše). Iz njega se, međutim, izdvajaju i trajno zadržavaju **samo naslov, link i vreme objave**. Telo samog članka nikada se ne posećuje niti preuzima, ni privremeno.
2. **Dozvola kao uhvaćeni bajtovi.** Pre svakog prvog čitanja izvora sačuvan je bajt-po-bajt zapis
   njegovih pravila (robots.txt, uslovi korišćenja), sa nedeljnom ponovnom proverom. Četrnaest
   izdavača je reklo ne i njihova odluka se poštuje po imenu, nikada se ne zaobilazi.
3. **Rok čuvanja.** `research/RETENTION.json` (od verzije v2, primenom odluke od 11.09.2026.): tekst naslova se zadržava **neograničeno** i prikazuje punu arhivu, dokle god to nalaže istraživačka potreba;
   red ostaje sa izvorom, linkom i vremenima, kao dokaz da je nešto objavljeno u tom minutu na toj
   adresi — što je činjenica o izdavaču, ne o imenovanom licu. (Napomena: prethodno obećano brisanje posle 90 dana poništeno je v2 izmenom). Pravilo R2 briše i sirove zapise
   izvora. Brisanje sprovodi `tools/apply_retention.py`, a šta je obrisano beleži se u
   `data/live/retention-ledger.jsonl`, koji se nikada ne prepisuje.
4. **Prigovor pre roka.** Pravilo R6: prigovor primljen na adresu iz odeljka 1 izvršava se u roku od
   **30 dana**, bez obzira na starost reda.
5. **Ograničeni primaoci.** Podaci se ne prodaju i ne razmenjuju komercijalno. Infrastrukturni primaoci uključuju GitHub (za hosting javne arhive u inostranstvu) i, u pojedinim modulima izolovano, AI provajdere isključivo za numeričke/geografske klasifikacije (naslovi se *ne* šalju eksternim AI provajderima, već ih obrađuje lokalni model). *[Preciznije u Izmeni 1.]*
6. **Nema praćenja posetilaca.** Sajt je statičan: bez kolačića, bez analitike, bez trekera, bez
   naloga.
7. **Integritet.** Svaki red nosi sha256 sirovog zapisa iz kog je nastao; ispravke se dopisuju i
   nikada ne brišu (`research/08-provenance/CORRECTIONS.md`).
8. **Ograničenje mašine.** Lokalni jezički modeli komentarišu zapis iza validatora koji proverava format, citate i strogo prisustvo upotrebljenih brojeva u ulaznim podacima (ali ne može garantovati semantičku istinitost tumačenja); svaki iskaz je mašinski označen kao veštački generisan (Akt o veštačkoj inteligenciji EU, član 50) i nikada se ne prikazuje kao merenje. Urednik zapisa može zaustaviti taj organ jednim fajlom.

### 6 · Objavljivanje i iznošenje

Javni snimak (`docs/`) objavljuje se na GitHub Pages i sadrži prozor od 24 sata. *[Zastarelo od 11.09.2026 — vidi Izmenu 1.]* Hosting znači da se
objavljeni snimak čuva i isporučuje sa servera van Republike Srbije. **Ovo je najslabija tačka ovog
dokumenta i navodi se otvoreno:** reč je o objavljivanju već objavljenih naslova u okviru naučnog
rada, a ne o prenosu zbirke podataka trećem licu radi njegove obrade. Alternativa — hosting u zemlji
— razmatra se i biće zabeležena kao izmena ovog dokumenta ako do nje dođe.

### 7 — Zašto lica nisu obaveštena pojedinačno

Član 24 ZZPL traži obaveštavanje kada podaci nisu prikupljeni od lica na koje se odnose, i predviđa
izuzetak kada je takvo obaveštavanje nemoguće ili iziskuje nesrazmeran napor, naročito kod obrade u
svrhe naučnog istraživanja, uz uslov da postoje zaštitne mere i da je **obaveštenje javno
objavljeno**. Zapis sadrži nekoliko hiljada naslova; utvrđivanje identiteta svakog pojedinca
pomenutog u vestima, pronalaženje njegovih kontakt podataka i upućivanje obaveštenja predstavljalo
bi nesrazmeran napor koji bi ugrozio ostvarivanje ciljeva ovog dokumentacionog projekta. Javna
evidencija (ovaj dokument) zamenjuje lično obaveštenje. Zato:

- zaštitne mere iz odeljka 5 postoje i proverljive su u kodu i podacima, *[Spolja samo delom — vidi Izmenu 3.]*
- ovo obaveštenje je javno objavljeno na sajtu projekta i u repozitorijumu, *[Na sajtu nije — vidi Izmenu 3.]*
- adresa za prigovor stoji na svakoj javnoj stranici. *[Netačno — vidi Izmenu 3.]*

### 8 · Prava lica

Pristup, ispravka, brisanje, ograničenje i **prigovor (član 37)** ostvaruju se pisanjem na
**beops.povratne@gmail.com** *[ranija lična adresa autora uklonjena — vidi Izmenu 3]*. Odgovor sledi u roku od 30 dana. Ako lice nije zadovoljno, ima pravo
pritužbe Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti.

### 9 · Šta bi ovaj dokument oborilo

Ako bi se pokazalo da naslovi u zapisu sadrže posebne kategorije podataka u meri koja nije očigledna
iz samog naslova; ako bi rok od 90 dana bio ocenjen kao predug za svrhu *[zastarelo — vidi Izmenu 1]*; ili ako bi objavljivanje
snimka van zemlje bilo ocenjeno kao iznošenje koje traži poseban osnov — pravilo se menja, a izmena
se dopisuje ovde i u `CORRECTIONS.md`. Dokument je napisan da bi mogao da bude oboren, ne da bi se
branio.

---

## ENGLISH

### 1 · Controller

Doc. dr Semir Poturak and prof. dr Darinka Golubović Matić, as the authors of a scientific paper
prepared for *Creating sustainable commUNiTy* (University Union — Nikola Tesla, 25 September 2026).
The processing runs on the authors' own equipment, is non-commercial, and **is not carried out on
behalf of the university and does not bind it**. Contact for any question or objection:
**beops.povratne@gmail.com** *[earlier personal address of the author removed — see Amendment 3]*.

### 2 · Purpose

Scientific research: building and testing a record of city data in which every value carries its
source, three times, a unit, one of five evidential states, and the captured permission that allowed
it to be read. The news layer exists so that what was published can be set beside what was measured
on the same day. There is no other purpose: no profiling, no targeting, no decisions about
individuals.

### 3 — Legal basis

- **Article 12(1)(6)** of the Serbian Personal Data Protection Act (ZZPL) — lawfulness. The basis is the **legitimate interest** in documenting and analyzing public information about the city for public interest, where the processing minimally interferes with privacy since it uses already public media headlines and extracts only short metadata (headline text).
- **Article 88** ZZPL — exemptions for scientific expression. Processing is performed for scientific expression, safeguarding freedom of expression and information.
- **Article 92** ZZPL provides the framework for safeguards, not a standalone legal basis.
- Headline, link and publication time are used within the scope of short quotation (**Article 49** of the Copyright and Related Rights Act); official materials fall outside copyright altogether (**Article 6(2)**). Serbia has **no text-and-data-mining exception**, and no part of this work relies on one.

### 4 · Categories of data subjects and data

| Data subjects | Data processed | What is **not** processed |
|---|---|---|
| Persons named in a published headline of a Belgrade outlet — predominantly public office holders | the name and role exactly as they appear in the headline; the link; publication time; reception time | article body, images, contact details, addresses, identification numbers, location, any special category of data |

No cameras. No health, religion, political opinion, sexual orientation, trade-union membership or any
other special category. No data about children. Nothing about any individual beyond what the outlet
itself published as a headline.

### 5 · Safeguards (Article 92)

1. **Minimisation by extraction.** The system technically receives the entire XML/RSS network response which may contain article summaries (this raw response is hashed and eventually deleted per rule R2). However, from it, **only the headline, link, and publication time** are extracted and retained. The body of an article itself is never fetched, not even temporarily.
2. **Permission as captured bytes.** Before the first read of any source, its rules (robots.txt,
   terms) were stored byte for byte, and are re-checked weekly. Fourteen publishers said no; their
   decision is honoured by name and never circumvented.
3. **Retention.** `research/RETENTION.json` (as of v2, following the decision on Sept 11, 2026): headline text is retained **indefinitely** to present the full archive for research needs; the
   row survives with its source, link and times, as evidence that something was published at that
   minute at that address — a fact about the publisher, not about the person named. (Note: the previous 90-day deletion promise was superseded by v2). Rule R2 deletes
   the raw feed captures as well. `tools/apply_retention.py` enforces it and what it erased is
   recorded in `data/live/retention-ledger.jsonl`, which is never rewritten.
4. **Objection before the window closes.** Rule R6: an objection received at the address in section 1
   is acted on within **30 days**, whatever the age of the row.
5. **Limited recipients.** Data is not sold or commercially exchanged. Infrastructure recipients include GitHub (for hosting the public archive abroad) and, in isolated modules, external AI providers strictly for numerical/geographical classification (headlines are *not* sent to external AI providers, they are processed locally). *[Made precise in Amendment 1.]*
6. **No visitor tracking.** The site is static: no cookies, no analytics, no trackers, no accounts.
7. **Integrity.** Every row carries the sha256 of the raw capture it came from; corrections are
   appended and never erased (`research/08-provenance/CORRECTIONS.md`).
8. **The machine is bounded.** Local language models comment on the record behind a validator that checks format, citations, and the strict presence of any used numbers in the input facts (though it cannot guarantee semantic truth of interpretations); every utterance is machine-marked as AI-generated (EU AI Act, Article 50) and is never presented as a measurement. The editor of record can stop that organ with a single file.

### 6 · Publication and transfer abroad

The public snapshot (`docs/`) is published on GitHub Pages and carries a 24-hour window. *[Outdated since 11 September 2026 — see Amendment 1.]* Hosting
means the published snapshot is stored and served from servers outside Serbia. **This is the weakest
point in this document and is stated plainly:** it is the publication of already-published headlines
as part of a scientific paper, not the transfer of a dataset to a third party for that party's own
processing. Hosting inside the country is under consideration, and would be recorded here as an
amendment.

### 7 — Why individuals were not notified one by one

Article 24 ZZPL requires notice where data were not collected from the data subject, and allows an
exception where such notice is impossible or would take disproportionate effort — particularly for
scientific research — provided safeguards exist and **the notice is made public**. The record holds
a few thousand headlines; determining the identity of each named individual, finding their contact details,
and sending individual notices would represent a disproportionate effort that would undermine the feasibility
of this documentation project. Public notice (this document) stands in for individual notification. Therefore:

- the safeguards in section 5 exist and are checkable in the code and in the data; *[From outside, only in part — see Amendment 3.]*
- this notice is published on the project's site and in the repository; *[Not on the site — see Amendment 3.]*
- and the objection address appears on every public page. *[Not true — see Amendment 3.]*

### 8 · Rights

Access, rectification, erasure, restriction and **objection (Article 37)** are exercised by writing to
**beops.povratne@gmail.com** *[earlier personal address of the author removed — see Amendment 3]*. An answer follows within 30 days. A person who is not satisfied may
complain to the Commissioner for Information of Public Importance and Personal Data Protection.

### 9 · What would overturn this document

If headlines in the record were shown to carry special categories of data beyond what the headline
itself makes obvious; if ninety days were judged too long for the purpose *[outdated — see Amendment 1]*; or if publishing the
snapshot outside the country were judged a transfer needing its own basis — the rule changes, and the
change is appended here and in `CORRECTIONS.md`. This document is written to be overturned, not
defended.

---

## Honest verdict

- Do danas smo bili **saobrazni u praksi, ali bez papira**. Praksa je bila dobra: minimizacija,
  poštovana odbijanja, nikakvi posebni podaci. Papir nije postojao, a inspektor čita papir.
  *Until today the practice was sound and the paperwork did not exist. An inspection reads paperwork.*
- Najslabija tačka nije rok čuvanja nego **hosting van zemlje**, i navedena je otvoreno u odeljku 6
  umesto da bude prećutana.
- Ovaj dokument ne zamenjuje mišljenje advokata i ne tvrdi da ga zamenjuje.

---

## Izmena 1 · Amendment 1 — 2026-09-16

**SR.** Tri rečenice gore zaostale su za odlukom od 11.09.2026 (`research/RETENTION.json` v2) i za
panelom D-003; ostaju vidljive, a važi sledeće:

1. **Objavljivanje (odeljak 6).** Javni sajt ne sadrži samo prozor od 24 sata: stranica `naslovi.html`
   prikazuje punu arhivu sačuvanih naslova (naslov, link, izvor i vremena). Tela članaka se ne objavljuju.
2. **Šta bi obaralo dokument (odeljak 9).** Umesto roka od 90 dana za naslove: ako bi **neograničeno
   čuvanje naslova** bilo ocenjeno kao nesrazmerno svrsi, pravilo R1 se menja i izmena se dopisuje ovde.
   Rok od 90 dana i dalje važi za sirove zapise izvora vesti (R2).
3. **Primaoci (odeljak 5.5).** Eksperimentalni AI panel (Google Gemini preko Antigravity, D-003) dobija
   samo brojčana očitavanja sa nazivima stanica i vremenima, javnu statistiku i procenu broja stanovnika
   u prozoru posmatranja. Naslovi vesti i imena osoba mu se ne šalju. Od 16.09.2026 njegov tekst prolazi
   validator citizen-v3 (C-074).

**EN.** Three sentences above lag behind the decision of 11 September 2026 (`research/RETENTION.json` v2)
and behind the D-003 panel; they stay visible, and the following applies:

1. **Publication (section 6).** The public site does not carry only a 24-hour window: `naslovi.html`
   shows the complete archive of retained headlines (headline, link, source and times). Article bodies
   are not published.
2. **What would overturn this document (section 9).** Instead of a 90-day period for headlines: if
   **indefinite retention of headlines** were judged disproportionate to the purpose, rule R1 changes
   and the change is appended here. The 90-day period still applies to raw news-feed captures (R2).
3. **Recipients (section 5.5).** The experimental AI panel (Google Gemini through Antigravity, D-003)
   receives only numeric readings with station names and times, public statistics, and the population
   estimate for the observation window. News headlines and names of persons are not sent to it. Since
   16 September 2026 its text passes validator citizen-v3 (C-074).

---

## Izmena 2 · Amendment 2 — 2026-12-30

**SR.** Rečenica iz Izmene 1 „Rok od 90 dana i dalje važi za sirove zapise izvora vesti (R2)“ ostaje
tačna, ali je pravilo R2 obuhvatalo i izvor koji od 17.09.2026 više nije izvor vesti. Važi sledeće
(`research/RETENTION.json` v3, ispravka C-099):

1. **Šta se zaista čuva.** Nijedan sakupljač vesti (RSS, gradska lista) ne čuva sirov mrežni odgovor:
   u `research/COLLECTORS.json` svih 22 imaju `store_raw: false`, a red čuva samo SHA-256 odgovora.
   To je strože od onoga što odeljak 5, tačka 1, opisuje („hešira, a kasnije u skladu sa R2 briše“) i stoji
   zapisano od C-079.
2. **S11 više nije izvor vesti.** S11 je do 17.09.2026 bio RSS saopštenja JKP „Beogradski vodovod i
   kanalizacija“. Od tada je to strana „Kvarovi na mreži“ (C-091): ulice bez vode, rok popravke i
   mesta cisterni. Njegova RSS faza nije sačuvala nijedan sirov snimak. Svih 1.585 sačuvanih snimaka
   (17.09–30.12.2026) jesu ta strana.
3. **Izuzeće.** Sirovi snimci S11 izlaze iz pravila R2 i čuvaju se bez roka, kao i sirove strane
   planiranih isključenja struje (S12, S54), koje nikad nisu bile pod R2. Ostaju lokalni dokaz, ne
   objavljuju se, i uklanjaju se na zahtev izdavača (R6). Naslovi iz RSS faze S11 ostaju pod R1.
4. **Zašto to ne širi obradu podataka o ličnosti.** Rok od 90 dana uveden je zbog sažetaka članaka i
   imena lica u njima (E-013). Strana kvarova ne nosi sažetke članaka; lično ime se na njoj javlja
   samo u nazivu ulice.
5. **Šta je proveravano kod izdavača.** Dozvola za S11 su snimci `robots.txt` i zaglavlja; uslovi
   korišćenja nikad nisu snimljeni. Sajt bvk.rs je 30.12.2026 pročitan po mapi sajta: strana „Terms of
   Service“ postoji i glasi samo „Under construction“; „Zaštita podataka o ličnosti“ uređuje podatke
   korisnika i zaposlenih preduzeća; „Politika privatnosti“ je neizmenjen WordPress obrazac. Nijedna ne
   postavlja uslov za preuzimanje ni rok čuvanja sadržaja sajta. Čitanje je išlo preko posrednog čitača
   i arhive, ne Beopsovim sakupljačem, i nije snimljeno u knjigu dozvola.
6. **Šta bi obaralo ovu izmenu.** Ako S11 ponovo počne da čita izvor vesti, izuzeće prestaje
   (`research/test_retention.py` tada pada). Ako izdavač objavi uslove koji ograničavaju čuvanje, ili
   to zatraži, sirovi snimci se uklanjaju po R6.

Osnov čitanja S11 (čl. 6 st. 2 ZASP) i dalje nosi oznaku „čitanje koje treba da potvrdi advokat“
(E-003); to pitanje ne zavisi od roka čuvanja i ova izmena ga ne zatvara.

**EN.** The sentence of Amendment 1 "The 90-day period still applies to raw news-feed captures (R2)"
remains true, but R2 also covered a source that stopped being a news source on 17 September 2026. The
following applies (`research/RETENTION.json` v3, correction C-099):

1. **What is actually kept.** No news collector (RSS, city listing) stores the raw network response:
   all 22 in `research/COLLECTORS.json` have `store_raw: false`, and a row keeps only the SHA-256 of
   the response. That is stricter than section 5, item 1, describes ("hashed and eventually deleted per rule
   R2") and has been on record since C-079.
2. **S11 is no longer a news source.** Until 17 September 2026 S11 was the press RSS of the Belgrade
   water utility. Since then it is the page "Network faults" (C-091): streets without water, the
   estimated repair hour and tanker locations. Its RSS phase stored no raw capture. All 1,585 stored
   captures (17 September to 30 December 2026) are that page.
3. **The exception.** Raw captures of S11 leave rule R2 and are kept without a period, like the raw
   pages of planned power outages (S12, S54), which were never under R2. They remain local evidence,
   are not published, and are removed at the publisher's request (R6). The headlines of S11's RSS
   phase stay under R1.
4. **Why this does not widen the processing of personal data.** The 90-day period was introduced
   because of article summaries and the names of persons in them (E-013). The faults page carries no
   article summaries; a personal name appears on it only in the name of a street.
5. **What was checked with the publisher.** The permission for S11 consists of captures of `robots.txt`
   and response headers; terms of use were never captured. On 30 December 2026 bvk.rs was read from
   its sitemap: a "Terms of Service" page exists and says only "Under construction"; "Zaštita
   podataka o ličnosti" governs the data of the utility's customers and employees; "Politika
   privatnosti" is the unmodified WordPress template. None sets a condition on downloading or a
   period for keeping the site's content. That reading went through an intermediary reader and an
   archive, not through the Beops collector, and is not in the permission ledger.
6. **What would overturn this amendment.** If S11 reads a news source again, the exception ends
   (`research/test_retention.py` then fails). If the publisher publishes terms that limit keeping, or
   asks, the raw captures are removed under R6.

The basis for reading S11 (Copyright Act Art. 6(2)) still carries the mark "a reading a lawyer should
confirm" (E-003); that question does not depend on the retention period and this amendment does not
close it.

---

## Izmena 3 · Amendment 3 — 2026-12-30

**SR.** Tri tvrdnje iz odeljka 7 i adresa iz odeljaka 1 i 8 upoređene su 30.12.2026 sa onim što javni
sajt i javni repozitorijum stvarno isporučuju (ispravke C-100 i C-101). Rečenice iz odeljka 7 gore ostaju
vidljive uz oznaku, dok je ranija lična Gmail adresa autora u odeljcima 1 i 8 zamenjena na mestu da
dokument više ne izlaže privatnu adresu. Važi sledeće:

1. **Gde je obaveštenje objavljeno.** Ovaj dokument je javan u repozitorijumu
   `github.com/3esign/beops`, u folderu `research/07-legal/`. Na sajtu projekta ga nema: nijedna strana
   ga ne prikazuje i nijedna ne vodi do njega.
2. **Adresa za prigovor ne stoji na svakoj javnoj strani.** Početna strana `/v2/` nema nijednu adresu.
   Barič strana i mapa na četiri jezika nose `beops.povratne@gmail.com`. Šest pratećih strana starog
   sajta, do kojih sadašnji sajt ne vodi ali se i dalje isporučuju, nosile su raniju ličnu adresu;
   njihova zamena adresom `beops.povratne@gmail.com` pripremljena je za objavu alatom
   `tools/ocisti_javni_imejl.py` (C-101).
3. **Jedna adresa.** Adresa za pitanja, ispravke i prigovore (odeljci 1, 5 tačka 4, i 8) je
   **beops.povratne@gmail.com**, ista koja stoji na javnim stranama. Prigovor poslat na raniju adresu
   važi jednako i ima isti rok od 30 dana.
4. **Šta se spolja može proveriti.** Pravilo o čuvanju (`research/RETENTION.json`), alat koji ga
   sprovodi (`tools/apply_retention.py`) i dnevnik brisanja nisu deo javnog repozitorijuma, pa čitalac
   spolja ne može da proveri tačku 3 odeljka 5. Dnevnik brisanja ne postoji jer do 30.12.2026 nijedno
   brisanje nije izvršeno. Pisma A i D iz napomene na vrhu takođe nisu u javnom repozitorijumu.
5. **Šta ova izmena ne popravlja.** Sajt nije menjan. Veza sa sajta ka ovom obaveštenju i adresa na
   svakoj strani i dalje ne postoje, pa se uslov „obaveštenje je javno objavljeno“ (član 24 ZZPL)
   trenutno oslanja samo na javni repozitorijum. Da li je to dovoljno jeste pitanje za advokata, kao i
   ostatak ovog čitanja.

**EN.** Three statements in section 7 and the address in sections 1 and 8 were compared on 30 December
2026 with what the public site and the public repository actually serve (corrections C-100 and C-101).
The sentences in section 7 above stay visible with a pointer, while the author's earlier personal Gmail
address in sections 1 and 8 is replaced in place so the document no longer exposes a private address.
The following applies:

1. **Where the notice is published.** This document is public in the repository
   `github.com/3esign/beops`, under `research/07-legal/`. It is not on the project's site: no page
   shows it and no page links to it.
2. **The objection address is not on every public page.** The landing page `/v2/` carries no address.
   The Barič page and its map in four languages carry `beops.povratne@gmail.com`. Six auxiliary pages
   of the old site, which the current site does not link to but which are still served, carried the
   earlier personal address; their replacement with `beops.povratne@gmail.com` is staged for
   publication by `tools/ocisti_javni_imejl.py` (C-101).
3. **One address.** The address for questions, corrections and objections (sections 1, 5 item 4, and
   8) is **beops.povratne@gmail.com**, the one that appears on the public pages. An objection sent to
   the earlier address counts the same and has the same 30-day period.
4. **What can be checked from outside.** The retention rule (`research/RETENTION.json`), the tool that
   enforces it (`tools/apply_retention.py`) and the erasure ledger are not part of the public
   repository, so an outside reader cannot check item 3 of section 5. The erasure ledger does not
   exist, because no erasure had been carried out by 30 December 2026. Letters A and D named in the
   note at the top are not in the public repository either.
5. **What this amendment does not repair.** The site was not changed. A link from the site to this
   notice, and an address on every page, still do not exist, so the condition "the notice is made
   public" (Article 24 ZZPL) currently rests on the public repository alone. Whether that is enough
   is a question for a lawyer, like the rest of this reading.

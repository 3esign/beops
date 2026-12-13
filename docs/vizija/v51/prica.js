// GUL26 · BEOPS v5 · presek 97e8c88e7
const prica={
  "cover": {
    "t": "BEOPS",
    "sec": 45,
    "say": [
      [
        "D",
        "Poštovane koleginice i kolege,<br>Kada govorimo o kvalitetu urbanog života, najčešće govorimo o prostoru, njegovoj organizaciji, dostupnosti sadržaja, kvalitetu životne sredine i potrebama stanovnika.<br>Međutim, danas želimo da otvorimo pitanje jednog resursa grada koji već postoji, a čiji potencijal još uvek nije dovoljno iskorišćen. To su urbani podaci.<br>Kroz istraživanje koje smo nazvali BEOPS želimo da pokažemo kako ponovna upotreba postojećih informacionih resursa može postati osnova za bolje razumevanje grada, donošenje urbanističkih odluka i, konačno, njegov redizajn."
      ]
    ],
    "see": "Naslov, autori i fakultet. U pozadini je stilizovan Beograd.",
    "guard": "BEOPS je istraživački prototip. Presek je od 12. decembra 2026. u 12.36 UTC.",
    "hand": "Darinka · 01 / Nova namena postojećeg"
  },
  "slides": [
    {
      "id": "reuse",
      "scene": 1,
      "layer": 2,
      "src": "organizam · 34 izvora",
      "name": "Nova namena postojećeg",
      "more": "BEOPS ne postavlja nove senzore. Čita podatke koje su drugi već javno objavili, povezuje ih, analizira i proverava. Nova vrednost nastaje tek kada podatak prođe svih pet koraka.",
      "talk": {
        "t": "Nova namena postojećeg",
        "sec": 42,
        "say": [
          [
            "D",
            "U arhitekturi i urbanizmu dobro poznajemo koncept adaptivne ponovne upotrebe postojećih objekata i prostora.<br>Postavili smo pitanje da li isti princip možemo primeniti na informacionu infrastrukturu grada.<br>Grad već poseduje veliki broj sistema za prikupljanje podataka. Međutim, oni su uglavnom organizovani sektorski, prikupljaju se za različite namene i retko se posmatraju kao celina.<br>Naša ideja nije da zamenimo postojeće sisteme, već da njihove podatke povežemo, proverimo i interpretiramo, dajući im novu upotrebnu vrednost."
          ]
        ],
        "see": "Od postojećih podataka do nove vrednosti kroz pet koraka.",
        "guard": "BEOPS koristi javno dostupne podatke. Lukovi su ilustracija veza.",
        "hand": "Darinka · 02 / Grad koji misli"
      }
    },
    {
      "id": "hook",
      "scene": 0,
      "src": "Landsat 8/9 · BEOPS",
      "widget": "pairs",
      "name": "Grad koji misli",
      "more": "Novi Beograd, 20. jun 2024. Isti satelit, Landsat 8, u istom preletu beleži temperaturu dve površine. Razmak od 5,97 °C najveći je u 43 letnja para. Snimci su javni i postoje godinama.",
      "talk": {
        "t": "Grad koji misli",
        "sec": 52,
        "say": [
          [
            "D",
            "Pogledajmo dva bloka Novog Beograda, Belvil i Blok 33.<br>Isti satelit, Landsat 8. Isti prelet, 20. juna 2024. godine.<br>Procenjena temperatura površine u uzorku Belvila iznosila je 43,71 stepen, a u Bloku 33 iznosila je 37,74 stepena Celzijusa.<br>Razlika je gotovo šest stepeni. To je najveća razlika u naša 43 letnja poređenja.<br>Govorimo o temperaturi površine. Koliko je bilo toplo pešaku u hladu, iz ovog snimka ne možemo da znamo.<br>Kako od jednog podatka dolazimo do pouzdanog saznanja? Semir će nam pokazati kako BEOPS pristupa tom problemu."
          ]
        ],
        "see": "Dva uzorka, isti prelet. Narandžasta označava Belvil.",
        "guard": "Kvadrati od 400 × 400 m. BEOPS procenjuje temperaturu površine iz zračenja, bez merenja vazduha na visini pešaka.",
        "hand": "Semir · 03 / Ko već meri grad?"
      }
    },
    {
      "id": "senses",
      "scene": 1,
      "layer": 1,
      "src": "organizam · mapa-lite · rizik-opstine",
      "name": "Ko već meri grad?",
      "more": "Na karti Beograda i okoline je 31 referentna stanica za vazduh. U ovom preseku pet od 17 opština nema pridruženu stanicu. Pripadnost se procenjuje po nazivu ili najbližem naselju. Odsustvo podataka ne govori o kvalitetu vazduha.",
      "talk": {
        "t": "Ko već meri grad?",
        "sec": 39,
        "say": [
          [
            "S",
            "Prvo smo pogledali ko već meri grad. U preseku od 12. decembra BEOPS povezuje i analizira podatke iz 34 javna izvora u osam oblasti.<br>Na karti Beograda i okoline vidimo 31 referentnu stanicu za praćenje kvaliteta vazduha.<br>Kada stanice rasporedimo po opštinama, za pet od sedamnaest beogradskih opština u ovom preseku nemamo pridruženu stanicu.<br>Odsustvo podataka ne znači odsustvo problema. Ono pokazuje granice našeg trenutnog znanja o gradu."
          ]
        ],
        "see": "31 referentna stanica na široj karti. Pet opština bez pridružene stanice.",
        "guard": "Pripadnost opštini je procenjena po nazivu ili najbližem naselju. Prazno mesto ne govori kakav je vazduh.",
        "hand": "Semir · 04 / Ritam signala"
      }
    },
    {
      "id": "rhythm",
      "scene": 2,
      "layer": 2,
      "src": "organizam · kvorum",
      "name": "Ritam signala",
      "more": "BEOPS prati osam oblasti. U poslednjih 125 minuta ažurirani su podaci iz 15 od 16 izvora vesti. Prozor provere je dvostruki ciklus izvora plus pet minuta: vesti se osvežavaju svakog sata, pa je prozor 125 minuta. Za saobraćaj je prozor 2.885 minuta, odnosno dva dana i pet minuta, jer najsporiji izvor, otvoreni podaci MUP-a o saobraćajnim nezgodama, objavljuje se jednom dnevno. Uz svaki podatak čuvaju se tri vremena: kada je mereno, kada je objavljeno i kada je stiglo. Dolazak podatka nije vreme merenja.",
      "talk": {
        "t": "Ritam signala",
        "sec": 42,
        "say": [
          [
            "S",
            "Kada kažemo da je podatak svež, na šta tačno mislimo?<br>Razlikujemo tri trenutka. Kada je nešto izmereno, kada je objavljeno i kada je stiglo do nas. Podatak koji je upravo stigao može biti star nekoliko sati.<br>Svaki izvor ima svoj ritam. Za vesti gledamo poslednjih 125 minuta. U tom prozoru ažurirani su podaci iz 15 od 16 izvora vesti.<br>Zato pre povezivanja podataka proveravamo na koje se vreme svaki od njih odnosi."
          ]
        ],
        "see": "Merenje, objava i prijem. Vesti proveravamo u prozoru od 125 minuta.",
        "guard": "Dva ciklusa plus pet minuta. Za dnevni izvor saobraćajnih podataka to je 2.885 minuta. To je prozor provere, ne kašnjenje.",
        "hand": "Semir · 05 / Ko proverava čula?"
      }
    },
    {
      "id": "check",
      "scene": 2,
      "layer": 2,
      "src": "prostorno i vremenski usklađeno poređenje",
      "name": "Ko proverava čula?",
      "more": "Sedam dana sat po sat BEOPS poredi podatke građanskih senzora sa podacima obližnjih referentnih stanica SEPA. Jedan par čine građanski senzor i najbliža SEPA stanica koja meri PM2,5, udaljena najviše 1 km. Takvih parova je 11: devet senzora tipa SDS011 i dva tipa PMS. Senzori tipa SDS011 pokazuju u proseku 38 % niže koncentracije PM2,5 u odnosu na SEPA, dok senzori tipa PMS pokazuju oko 2 % više koncentracije. Prosek je računat na sedam parova koji imaju i merenje vlažnosti (pet SDS011, dva PMS); tri para nemaju merenje vlažnosti i ne ulaze u prosek. Jedan senzor pokazuje značajno odstupanje (oko 11 % SEPA vrednosti) i isključen je iz poređenja. Mogući uzroci odstupanja mogu biti stanje senzora ili uslovi okruženja, ali to treba dalje proveriti. Senzor dalji od 1 km od stanice ne ulazi u poređenje.",
      "talk": {
        "t": "Ko proverava čula?",
        "sec": 51,
        "say": [
          [
            "S",
            "Kako znamo koliko možemo da verujemo građanskom senzoru?<br>Sedam dana, sat po sat, poredili smo ga sa najbližom referentnom stanicom Agencije za zaštitu životne sredine koja meri PM2,5, na udaljenosti do jednog kilometra.<br>Našli smo 11 parova. Za tri nemamo podatke o vlažnosti. Jedan senzor je pokazivao svega oko 11 odsto referentne vrednosti i isključen je iz zbirnog poređenja.<br>U preostalih sedam parova senzori tipa SDS011 pokazuju oko 62 odsto referentne vrednosti, a PMS oko 102 odsto.<br>Ovo je preliminarna provera pouzdanosti. Za potpunu kalibraciju potrebna su dodatna merenja."
          ]
        ],
        "see": "Vertikalna linija predstavlja referentnu vrednost SEPA.",
        "guard": "11 parova na najviše 1 km. Pet SDS011 i dva PMS ulaze u prosek. Za tri para nedostaje vlažnost. Senzor 70644 izdvojen je zbog odstupanja. Uzrok nije utvrđen.",
        "hand": "Semir · 06 / Tri leta, 43 preleta"
      }
    },
    {
      "id": "memory",
      "scene": 3,
      "src": "Landsat 8/9 · BEOPS",
      "widget": "pairs",
      "name": "Tri leta, 43 preleta",
      "more": "Jun–avgust 2024–2026, najmanje 95% vedrog uzorka na obe lokacije. Godišnji proseci razlike su 3,96, 3,63 i 3,60 °C. Najmanja razlika je 2,06 °C, najveća 5,97 °C. Satelit vidi površine, a ne vazduh na visini pešaka.",
      "talk": {
        "t": "Tri leta, 43 preleta",
        "sec": 50,
        "say": [
          [
            "S",
            "Vratimo se Belvilu i Bloku 33. Narandžasti stub je onaj junski dan koji nam je Darinka pokazala.<br>Svaki stub predstavlja jedan letnji prelet od 2024. do 2026. Za obe lokacije tražili smo najmanje 95 odsto vedrog uzorka.<br>Pogledajte ceo niz. Koliko puta je površina Bloka 33 bila toplija?<br>Nijednom.<br>Prosečna razlika bila je 3,72 stepena Celzijusa. Vidimo da se obrazac ponavlja tokom tri leta.<br>Šta ga objašnjava? Darinka, šta vidiš kada ova dva bloka pogledaš kao urbanista?"
          ]
        ],
        "see": "Narandžasti stub je 20. jun 2024. Isprekidana linija je prosek.",
        "guard": "Zadržati dve sekunde tišine pre „Nijednom“. Najmanja razlika je 2,06 °C. Rezultat važi za ova dva uzorka.",
        "hand": "Darinka · 07 / Šta pravi razliku?",
        "click": "Dodirni stub ili prevuci preko niza za datum i obe temperature."
      }
    },
    {
      "id": "form",
      "scene": 3,
      "src": "Landsat 8/9 · toplota_blokovi",
      "name": "Šta pravi razliku?",
      "more": "U istim uzorcima od 400 × 400 m upoređujemo NDVI. Indeks ulazi u procenu emisivnosti površine. Zato deo razlike može poticati iz proračuna. Za razdvajanje uticaja materijala, oblika i vegetacije potrebno je dodatno merenje.",
      "talk": {
        "t": "Šta pravi razliku?",
        "sec": 60,
        "say": [
          [
            "D",
            "Sa urbanističkog aspekta, posmatramo dve različite tipologije izgradnje.<br>Belvil predstavlja noviju, gušću izgradnju, dok Blok 33 predstavlja modernistički koncept organizacije urbanog prostora.<br>Jedan od pokazatelja koje analiziramo jeste normalizovani vegetacijski indeks – NDVI.<br>On se određuje na osnovu refleksije crvenog i bliskog infracrvenog dela spektra satelitskih snimaka.<br>U Belvilu iznosi 0,25, a u Bloku 33 iznosi 0,48.<br>Važno je naglasiti da NDVI nije procenat zelenih površina, već spektralni pokazatelj prisustva i razvijenosti vegetacije.<br>Vegetacijski indeks učestvuje i u proceni emisivnosti površine, pa deo temperaturne razlike proizlazi iz samog postupka proračuna.<br>Zato se pitamo koliko uočene razlike možemo pripisati urbanoj morfologiji, koliko materijalizaciji, a koliko vegetaciji?"
          ]
        ],
        "see": "Vegetacijski indeks za iste uzorke u Belvilu i Bloku 33.",
        "guard": "NDVI utiče i na procenu emisivnosti. Za tačan doprinos treba ponoviti proračun iz radijansi.",
        "hand": "Darinka · 08 / Hlad ispod krošnji"
      }
    },
    {
      "id": "forest",
      "scene": 5,
      "src": "toplota_blokovi · Landsat 8/9",
      "name": "Hlad ispod krošnji",
      "more": "Na 41 zajedničkom letnjem preletu površina Košutnjaka bila je u proseku hladnija za 9,14 °C. NDVI iznosi 0,706. Poređenje ne izdvaja doprinos same vegetacije.",
      "talk": {
        "t": "Hlad ispod krošnji",
        "sec": 40,
        "say": [
          [
            "D",
            "Da bismo proširili poređenje, u analizu uvodimo Košutnjak kao hladnu referencu urbane šume.<br>Na 41 zajedničkom satelitskom preletu prosečna razlika temperature površine između Košutnjaka i Belvila iznosila je 9,14 stepeni.<br>Vegetacijski indeks Košutnjaka iznosi 0,706.<br>Međutim, ne možemo zaključiti da je vegetacija sama izazvala celokupnu temperaturnu razliku.<br>Ovo poređenje nam omogućava da formulišemo konkretnu hipotezu o odnosu vegetacije, urbane strukture i mikroklime, koju je potrebno dalje proveravati na terenu."
          ]
        ],
        "see": "Košutnjak je u proseku hladniji za 9,14 °C pri 41 zajedničkom preletu.",
        "guard": "Razlika uparenih snimaka nije razlika dva nezavisna proseka. Uticaj samih krošnji tek treba izmeriti.",
        "hand": "Darinka · 09 / A noću?"
      }
    },
    {
      "id": "night",
      "scene": 5,
      "src": "toplota_blokovi · MODIS",
      "widget": "dn",
      "name": "A noću?",
      "more": "Danju poredimo 43 i 41 par, noću 33 i 31. Noćni piksel MODIS-a je oko 1 km. Datumi se razlikuju. Za Košutnjak prosek svih noćnih parova je 1,08 °C. Uz jednaku težinu proseka Terra i Aqua dobijamo 1,01 °C. Obe prikazane noćne sredine su ispod internog praga od 2 °C. Pojedinačne razlike mogu biti veće.",
      "talk": {
        "t": "A noću?",
        "sec": 48,
        "say": [
          [
            "D",
            "Grad ne funkcioniše samo tokom dana. Materijali koji danju apsorbuju sunčevu energiju mogu je noću oslobađati.<br>Da li bismo istu razliku videli i noću? Za Belvil i Blok 33 dnevni prosek razlike je 3,72 stepena, a noćni svega 0,21.<br>Obe noćne srednje razlike na ekranu su ispod praga koji smo u BEOPS-u postavili na dva stepena.<br>Noćni MODIS snimci imaju grublju prostornu rezoluciju. Razlikuju se i datumi snimanja. Zato nam za odgovor o uslovima u ulici trebaju merenja na terenu."
          ]
        ],
        "see": "Isti parovi lokacija danju i noću.",
        "guard": "Dnevni i noćni datumi se razlikuju. Prag se odnosi na proseke. Terra i Aqua imaju jednaku težinu.",
        "hand": "Darinka · 10 / Dvostruko opterećenje"
      }
    },
    {
      "id": "double",
      "scene": 8,
      "src": "rizik-opstine · toplota_blokovi · EU 2024/2881",
      "widget": "air",
      "name": "Dvostruko opterećenje",
      "more": "Za Belvil imamo 44 letnja snimka i srednju temperaturu površine 43,04 °C. Na stanici Omladinskih brigada od 9. septembra do 11. decembra 2026. dnevni prosek PM2,5 bio je iznad 25 µg/m³ u 25 od 72 dana sa podacima. Vrednost za EU 2030. koristimo kao reper. Mesta i periodi se razlikuju. Istovremena izloženost nije utvrđena.",
      "talk": {
        "t": "Dvostruko opterećenje",
        "sec": 53,
        "say": [
          [
            "D",
            "Na Novom Beogradu evidentirane su visoke temperature površine i prekoračenja referentne vrednosti koncentracije PM2,5.<br>Levo je letnja temperatura površine u uzorku Belvila. Desno su podaci sa stanice Omladinskih brigada od septembra do decembra. U 25 od 72 dana sa podacima dnevni prosek bio je iznad 25 mikrograma po kubnom metru. Kao merilo za poređenje uzeli smo prag Evropske unije za 2030. godinu.<br>Ovde imamo različite lokacije i različite periode. Iz ovih podataka ne znamo da li je isti pešak istovremeno bio izložen i toploti i česticama.<br>Gde bismo prvo merili oboje?"
          ]
        ],
        "see": "Levo su letnji snimci, desno dnevni proseci na stanici Omladinskih brigada.",
        "guard": "Različita mesta i periodi. Ne zaključujemo o istovremenoj izloženosti niti o pravnoj usklađenosti.",
        "hand": "Darinka · 11 / Gde je granica?"
      }
    },
    {
      "id": "plan",
      "scene": 8,
      "src": "planovi · toplota_blokovi",
      "widget": "tbl",
      "name": "Gde je granica?",
      "more": "BEOPS prati 23 plana. U bazi je 15 tačaka opštine i sedam tačaka naselja. Jedan zapis nema lokaciju. Nijedan zapis nema geometriju obuhvata. Proverom planske dokumentacije i unosom granica ovi slojevi bi pomogli u identifikovanju prioritetnih zona za urbanu regeneraciju na osnovu pouzdanih nalaza.",
      "talk": {
        "t": "Gde je granica?",
        "sec": 54,
        "say": [
          [
            "D",
            "Na primeru Belvila možemo da pokažemo dva sloja. Imamo procenu temperature površine i vegetacijski indeks. Gde se završava obuhvat plana koji bi mogao da utiče na taj prostor?<br>BEOPS prati 23 plana. Za njih u ovoj bazi još nemamo granice obuhvata. Tačka opštine nije dovoljna da znamo da li određena ulica pripada planu.<br>Sledeći korak je da proverimo plansku dokumentaciju i unesemo tačnu granicu. Tek tada bi ovi slojevi zajedno pomogli u identifikovanju prioritetnih zona za urbanu regeneraciju na osnovu pouzdanih nalaza.<br>A koliko možemo verovati zaključcima koje sistem već daje?"
          ]
        ],
        "see": "Dva sloja nad Belvilom. Granica plana nedostaje u bazi.",
        "guard": "Proveriti plansku dokumentaciju pre zaključka o konkretnoj ulici.",
        "hand": "Semir · 12 / Dovoljno tačno?"
      }
    },
    {
      "id": "forecast",
      "scene": 6,
      "src": "BEOPS · Brier Skill Score",
      "name": "Dovoljno tačno?",
      "more": "Do 12. decembra 2026. u 12.36 UTC oznaku „tačno“ dobile su 584 od 779 prognoza. Verovatnoće ocenjujemo odvojeno. Brierova ocena je 0,190184 prema 0,187660 za stalnu učestalost u istom uzorku. Manja je bolja. Brier Skill Score iznosi −0,013. Za kišu na aerodromu je +0,21, a za temperaturu −0,42.",
      "talk": {
        "t": "Dovoljno tačno?",
        "sec": 56,
        "say": [
          [
            "S",
            "Pogledajte broj s leve strane. Oko 75 odsto prognoza dobilo je oznaku „tačno“. Da li biste na osnovu toga rekli da je sistem uspešan?<br>Proverili smo i koliko su dobre verovatnoće koje je najavio. Brierova ocena meri koliko su te verovatnoće odstupile od onoga što se dogodilo. Manja ocena je bolja.<br>Za poređenje smo uzeli stalnu verovatnoću jednaku učestalosti ishoda u istom uzorku. Brier Skill Score je malo ispod nule. Ukupnu prednost nismo pokazali.<br>Za kišu na aerodromu rezultat je povoljniji, za temperaturu slabiji. To su pitanja za sledeću proveru."
          ]
        ],
        "see": "Tačni ishodi pored ocene kvaliteta verovatnoća.",
        "guard": "Poređenje je retrospektivno. Kiša ima 102 ocene, temperatura 146. Podgrupe su opisne.",
        "hand": "Semir · 13 / Ko sumnja u AI?"
      }
    },
    {
      "id": "minds",
      "scene": 4,
      "src": "organizam · misli-7d",
      "name": "Ko sumnja u AI?",
      "more": "Posmatrač uočava pojavu. Povezivač traži moguće veze. Sumnjalo kritički preispituje zaključke i traži druga objašnjenja na osnovu istih dokaza. Replike na ekranu pripremljene su za izlaganje.",
      "talk": {
        "t": "Ko sumnja u AI?",
        "sec": 47,
        "say": [
          [
            "S",
            "Hajde da pokažemo šta za nas znači kritička provera zaključka veštačke inteligencije. Uzećemo upravo primer koji smo zajedno videli.<br>Posmatrač uočava da je površina Belvila toplija u sva 43 poređenja. Povezivač primećuje da topliji uzorak ima i niži vegetacijski indeks.<br>Sumnjalo postavlja pitanje koje je Darinka već otvorila. Ako vegetacijski indeks ulazi u proračun temperature, koliko razlike potiče iz same metode?<br>To je primer kako ove tri uloge rade. Pre nego što predložimo intervenciju, proveravamo šta dokazi zaista dopuštaju da zaključimo."
          ]
        ],
        "see": "Tri uloge preispituju isti primer iz Belvila.",
        "guard": "Replike su autorska ilustracija uloga, a ne transkript rada modela.",
        "hand": "Semir · 14 / I sumnja se proverava"
      }
    },
    {
      "id": "gate",
      "scene": 4,
      "src": "misli-7d · tok_7d",
      "name": "I sumnja se proverava",
      "more": "Pravila su propustila 219 predloga, a odbila 150. Autori odbijenih predloga su Posmatrač i Povezivač (zajedno 91) i Sumnjalo (59). I prihvaćene i odbijene predloge treba nezavisno oceniti.",
      "talk": {
        "t": "I sumnja se proverava",
        "sec": 48,
        "say": [
          [
            "S",
            "Naravno, ni modul koji proverava druge module ne možemo smatrati nepogrešivim.<br>Zato BEOPS proverava i njegove predloge. Tokom sedam dana sistem je proverio ukupno 369 predloga. Pravila su propustila 219, a odbila 150.<br>Ko je napisao 59 od tih 150 odbijenih predloga?<br>Napisalo ih je Sumnjalo. I sama sumnja prolazi proveru.<br>Ovi brojevi pokazuju koliko se provera koristi. Koliko je odluka bilo ispravno, tek treba nezavisno oceniti. Važno nam je da za svaku odluku možemo da proverimo razlog."
          ]
        ],
        "see": "Od 369 predloga prošlo je 219. Sumnjalo je autor 59 odbijenih.",
        "guard": "Pravila donose odluku. Pouzdanost treba nezavisno oceniti na prihvaćenim i odbijenim primerima.",
        "hand": "Semir · 15 / Šta BEOPS ne zna?"
      }
    },
    {
      "id": "unknown",
      "scene": 7,
      "src": "ne-zna · presek 12.12.2026. 12.37 UTC",
      "name": "Šta BEOPS ne zna?",
      "more": "Od 9. septembra do 11. decembra 2026. mrežni brojač prekoračenja ima podatke za 73 od 94 dana. Za 21 dan nemamo odgovor. Na stanici Omladinskih brigada PM2,5 je dostupan za 72 dana. Od tih 72 dana, 25 je bilo iznad izabranog praga.",
      "talk": {
        "t": "Šta BEOPS ne zna?",
        "sec": 44,
        "say": [
          [
            "S",
            "Setite se onih 25 dana sa povišenim koncentracijama na jednoj stanici. Evo zašto uz broj dana uvek pišemo i koliko smo ih posmatrali.<br>U posmatranom periodu od 94 dana, brojač za mrežu ima podatke za 73 dana. Na stanici Omladinskih brigada za PM2,5 ih ima 72.<br>Za dane koji nedostaju ne možemo pretpostaviti da je vazduh bio čist.<br>BEOPS nam tako pokazuje i gde je potrebno dodatno istraživanje. Darinka, kako bismo ga sproveli na ulici?"
          ]
        ],
        "see": "Od 94 dana mreža ima podatke za 73. Na jednoj stanici za PM2,5 imamo 72 dana.",
        "guard": "Za 21 dan u mrežnom brojaču ne znamo da li je bilo prekoračenja.",
        "hand": "Darinka · 16 / Sledećeg leta?"
      }
    },
    {
      "id": "learn",
      "scene": 9,
      "src": "Predlog istraživanja",
      "name": "Sledećeg leta?",
      "more": "Prva dva koraka imamo: postojeće podatke i proverena saznanja. Prostorna odluka, redizajn i bolji kvalitet života tek treba da se dokažu. Predlog ogleda: pre sadnje drvoreda izabrati sličnu ulicu bez intervencije. U obe ulice meriti pre i posle intervencije: temperaturu površine i vazduha, senku i iskustvo pešaka. Ponoviti merenja u sličnim uslovima i objaviti i neuspeh.",
      "talk": {
        "t": "Sledećeg leta?",
        "sec": 90,
        "say": [
          [
            "D",
            "Na početku smo govorili o ponovnoj upotrebi postojećih urbanih podataka.<br>Pokazali smo kako njihovim povezivanjem, proverom i analizom možemo identifikovati određene prostorne obrasce i formulisati istraživačke hipoteze.<br>Ali krajnji cilj nije digitalni model grada.<br>Krajnji cilj je unapređenje kvaliteta života njegovih stanovnika.<br>Zato kao naredni korak predlažemo konkretan urbani eksperiment.<br>Izabrati dve uporedive ulice. U jednoj sprovesti intervenciju, na primer sadnju drvoreda, dok bi druga služila kao kontrolna lokacija.<br>U obe ulice sprovesti merenja pre i posle intervencije, pratiti temperaturu površina i vazduha, kao i iskustvo pešaka.<br>Na taj način zatvaramo istraživački ciklus – od podatka do saznanja, od saznanja do odluke, od odluke do redizajna i od redizajna do ponovnog merenja."
          ],
          [
            "S",
            "Grad koji misli nije grad koji samo prikuplja podatke. To je grad koji uči iz sopstvenih odluka."
          ],
          [
            "D",
            "Ko će se sledećeg leta vratiti da izmeri da li je ljudima zaista bolje?<br>Hvala na pažnji."
          ]
        ],
        "see": "Predlog ogleda sa dve ulice i završno pitanje.",
        "guard": "Ovo je predlog istraživanja. Ostavite pitanje na platnu i posle aplauza.",
        "hand": "Darinka → Semir → Darinka · Pitanja publike"
      }
    }
  ]
};

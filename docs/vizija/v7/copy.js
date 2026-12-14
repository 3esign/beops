const words={
  "sr": [
    "Počni obilazak",
    "Dalje",
    "Od početka",
    "O projektu",
    "Pogledaj podatke",
    "Istraži",
    "Povratak",
    "Povuci za rotaciju · Točkić za zum",
    "Sadržaj",
    "Jezik",
    "Promeni temu",
    "Ceo ekran",
    "Vrati kameru",
    "Približi",
    "Udalji",
    "Prethodni čin",
    "Sledeći čin",
    "Zatvori",
    "Kretanje",
    "Povuci za rotaciju. Pomeri kadar desnim tasterom miša ili sa dva prsta. Približi točkićem ili širenjem prstiju. WASD pomera kameru, strelice vode kroz priču, T menja temu, Esc vraća prikaz.",
    "Površina",
    "Stanice",
    "Veze",
    "Izaberi oznaku ili pomeri kameru",
    "Presek",
    "Stilizovan grad. Položaji uzoraka i stanica su iz BEOPS-a. Zgrade, mostovi i putanje su ilustracije.",
    "Prosek leta",
    "Izaberi prelet",
    "Grad nije moguće prikazati u WebGL-u. Dostupan je jednostavniji prikaz.",
    "Jezik prezentacije",
    "Oznake prikazuju procenu temperature površine, a ne vazduha.",
    "Jun–avgust",
    "Razlika",
    "Referentne stanice",
    "Izvori vesti",
    "Prihvaćeno",
    "Odbijeno",
    "Projekcije",
    "Tačne",
    "Planovi",
    "Granice",
    "Promene koda",
    "Uzorci",
    "Zelenilo",
    "Više o BEOPS-u"
  ]
};
const front={
  "sr": [
    "GUL26 · Arhitektonski fakultet, Beograd · 14.12.2026.",
    "BEOPS –|od ponovne upotrebe urbanih podataka do redizajna grada",
    "Grad već meri sebe. Mozak grada je radna analogija za program koji te podatke čita zajedno i neprekidno, povezuje ih, tumači i kritički preispituje. BEOPS je njen prvi prototip za Beograd: pokazujemo zamisao, ono što danas radi i ono što još nije izmereno.",
    "Grad koji misli"
  ]
};
const extra={
  "sr": {
    "table": "12 uzoraka · leto 2024–2026 · temperatura površine i NDVI",
    "reviews": "aktivnih javnih uvida u ovom preseku",
    "dn": {
      "cap": "Leto 2024–2026 · isti uzorci · razlika temperature površine",
      "day": "Dan · Landsat",
      "night": "Noć · MODIS",
      "thr": "Isprekidana linija: prag nalaza od 2 °C. Ispod njega razlika nije nalaz. Noćni piksel ima oko 1 km, uzorak 400 m.",
      "pairs": [
        [
          "Belvil − Blok 33",
          "43 preleta",
          "33 noći"
        ],
        [
          "Belvil − Košutnjak",
          "41 prelet",
          "31 noć"
        ]
      ]
    },
    "air": {
      "cap": "Presek 13.12.2026. 19.37 UTC · 9.9.–13.12.2026 · najgora stanica u opštini",
      "head": [
        "Opština",
        "PM2,5 dana > 25",
        "Najtopliji uzorak, dan / noć"
      ],
      "none": "nema uzorka",
      "foot": "Direktiva (EU) 2024/2881, od 2030: najviše 18 dana godišnje. Broj je donja granica, jer brojač vidi samo sačuvane dane. Satni SEPA podaci su preliminarni. Toplota: razlika prema Košutnjaku, leto."
    },
    "notes": "Tekst izlaganja (N)"
  }
};
const method={
  "sr": "Za ova dva uzorka od 400 × 400 m BEOPS procenjuje temperaturu iz Landsat zračenja. Emisivnost zavisi od vegetacije. Najmanji razmak od 2,06 °C blizu je internog praga od 2 °C."
};
const presek={
  "night": [
    [
      3.72,
      0.21
    ],
    [
      9.14,
      1.01
    ]
  ],
  "air": [
    [
      "Grocka",
      32,
      73,
      null
    ],
    [
      "Novi Beograd",
      25,
      74,
      [
        "Belvil",
        9.14,
        1.01
      ]
    ],
    [
      "Obrenovac",
      26,
      75,
      null
    ],
    [
      "Zemun",
      26,
      75,
      [
        "Donji grad",
        8.43,
        -0.88
      ]
    ],
    [
      "Palilula",
      23,
      75,
      [
        "Krnjača",
        7.06,
        -1.91
      ]
    ]
  ]
};

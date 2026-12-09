# Changes

Each version of this dataset says what it is not, relative to the one before it. Older versions are not rewritten.

## 1.3 — 2026-12-09

A refusal is now given in the words of the review that recorded it. `reviewer_reason` used to be the first-review `reuse` text, which a source that refuses later keeps: S74 (Gradnja.rs) added `Disallow: /feed/` to its robots.txt on 2026-11-08, was set opted_out that day, and would have been listed as a refusal with the reason "no statement". For a refusing source the newest dated registry entry that names its status is now the reason, still unedited except for whitespace; S74 is the only refusal that has one, and the reasons of the other refusals are unchanged. The rows follow the registry and the capture ledger as of the build date, so this version also carries the sources, the refusal and the captures recorded since 1.2; the counts are in MANIFEST.json. Files are now written atomically, which changes no byte of them. The citation used to carry v1.0's count, 215, typed into it, and so disagreed with the title and the table of every later version; it now carries the number of rows written. The creators are now listed Poturak, Golubović Matić; 1.0 to 1.2 listed them the other way round. The deposition description used to call all the rows of refusals.csv sources that declined while the README counted only the opted_out ones; both now give the same count with its breakdown by status, since one of those rows is a 403 and one a no-redistribution clause.

## 1.2 — 2026-09-11

Capture manifest hashes are read and verified from stored evidence; outcomes are explicit allowed/refused/unknown. Each content edition is preserved under releases/<edition_id>.

## 1.1 — 2026-09-10

Three corrections, none of them to a row. (a) The data dictionary's caveat on `status` was shorter than the README's and had lost "compliance score" and "ranking"; both now quote one sentence held in one place. (b) `zenodo.json` was written by hand while stating that it had been generated from the record; it is now generated from the record, and carries the version it describes, which it did not before. (c) v1.0's manifest was a listing of the directory, so a working note left in that folder was published as part of the dataset; the manifest is now built from a declared list and a file that is not on it stops the build. The CSVs of 1.1 are byte-identical to those of 1.0, verified by hash.

## 1.0 — 2026-09-10

First publication: 215 sources reviewed, the refusals named, the permission captures listed by hash.

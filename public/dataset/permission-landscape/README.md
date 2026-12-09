# The permission landscape of a European capital

**229 public data sources reviewed for a city observatory, with the reasons.**
Version 1.3 · licence **CC BY 4.0**. Capture dates are recorded in captures.csv; execution time is in MANIFEST.json.

A city-scale evidence instrument can be built for nothing. What cannot be bought is permission. This
dataset is the measurement of that: every source considered for the Belgrade Evidence Observatory,
what was decided about it, why, and whether the bytes that justified the decision are on file.

| | |
|---|---|
| sources reviewed | 229 |
| refusals listed in refusals.csv | 17 (15 opted out, 1 blocked, 1 restricted) |
| unresolved and therefore not collected | 1 |
| actually polled | 39 |
| permission captures on file | 1685 |

Status breakdown: probe_ok 116, collected 28, lead 26, primary_page 25, opted_out 15, no_coverage 10, dead 2, account_required 2, token_required 1, restricted 1, needs_decision 1, blocked 1, probe_tls_failed 1

## Files

`sources.csv` · `refusals.csv` · `captures.csv` · `data_dictionary.md` · `README.md` · `CHANGES.md` · `zenodo.json` — and `MANIFEST.json`, which holds the sha256 and
byte length of each. **Read the data dictionary before the CSVs.** It says what a status is and, more
importantly, what it is not. `CHANGES.md` says what each version is not, relative to the one before it.

## How to cite

> Poturak, S., & Golubović Matić, D. (2026). The permission landscape of a European capital: 229 public data sources reviewed for a city observatory (v1.3) [Data set]. Belgrade Evidence Observatory for Public Signals (BEOPS). https://doi.org/10.5281/zenodo.25017588

## What this is honest about

- A status is a reading of what a site said on one day, in the reviewer's words. It is
  not a legal characterisation of any organisation, not a compliance score, and not a ranking.
- The source list is incomplete and its gaps are not random: it was assembled by reading robots files
  and terms pages rather than by reading the statute, and it under-represents official publishers,
  who are exactly the ones whose material is least encumbered.
- No refusal was contacted, argued with, or routed around, and none appears here as anything other
  than a decision this project accepted.
- The captured bytes are not included. Their hashes are.

## Licence

The dataset is offered under **CC BY 4.0**. It contains this project's own descriptions and decisions.
It contains no third-party content, no measurement values, and no personal data.

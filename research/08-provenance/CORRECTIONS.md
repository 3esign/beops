# Corrections

*Every time this system produced a false statement, what it said, and why.*

This file is append-only. Nothing is removed from it, including the entries
that are embarrassing. A provenance system that hides its own failures is
worth nothing, because the one thing it is supposed to prove is that it does
not quietly say things that are untrue.

---

## C-001 — `legal_capture.py` reported a total failure as a permission

**When** 2026-09-06, 00:21 UTC — the very first run of the tool.

**What it said.** Seven captures (`S134`–`S140`) each wrote:

```json
"allowed_for_us": true
```

**What was actually true.** Every single HTTP request in all seven captures had
failed. The Python interpreter in use had no usable CA bundle, so every
`https://` fetch raised:

```
URLError: <urlopen error [SSL: CERTIFICATE_VERIFY_FAILED]
certificate verify failed: unable to get local issuer certificate>
```

Zero bytes were retrieved. Every `status_by_url` value was `null`. Every
`robots.txt` was unreadable. The captures contained no evidence whatsoever.

**The defect.** The verdict was computed as:

```python
"allowed_for_us": all(
    (p["allowed_for_us"] is not False)
    for v in verdicts.values() for p in v["paths"].values()
)
```

When `robots.txt` cannot be read, `robotparser` yields `None`, not `False`.
`None is not False` evaluates to `True`. So the boolean collapsed two very
different states — *permitted* and *unknown* — into one, and chose the
flattering one. An empty set of paths would also have returned `True`, since
`all([])` is `True`: a source with no paths checked at all would have been
reported as permitted.

**Why it matters more than an ordinary bug.** This tool exists for exactly one
purpose: to make it impossible for the project to claim a permission it does
not have. On its first run it manufactured seven such claims. Had this gone
unnoticed for a week, seven sources would have been collected, published, and
cited — with a stored "proof" file that contained nothing but failures.

**The fix**, in `tools/legal_capture.py`:

1. The verdict is now three-state — `True` / `False` / `None` — computed as:
   `False` if any path is explicitly disallowed; `None` if any `robots.txt` was
   unreadable, any URL unreachable, any path verdict unknown, or no paths were
   checked at all; `True` only otherwise.
2. Each capture now records `capture_ok`, `fetch_failed_urls`,
   `robots_unreadable_origins`, and `tls_trust` — the provenance of the
   *capture's own* trust decision.
3. TLS is built from `truststore` (OS store) or `certifi`, and there is no
   unverified mode. A capture that cannot verify who it is talking to fails.
4. `tools/build_provenance_index.py` renders `None` under **Evidence
   incomplete**, a section that did not exist before, and which states plainly
   that an unknown is not a permission.

**The seven bad captures are not deleted.** They remain at
`research/evidence/legal/S13*/20260906T0021*Z/`, and their ledger lines remain
in `LEDGER.jsonl`. They are honest records of a failed capture; only the
verdict was wrong, and the verdict is now overridden by the later, successful
capture of the same source. The generator uses the newest capture per source,
so the index shows the truth — but the wrong line stays visible in the ledger,
which is the point.

**Generalisation, now a rule in `README.md` and `CONTRIBUTING.md`.** In this
project, *unknown* and *permitted* are never the same value. Wherever a check
can fail to run, its failure must be representable, and the representation must
not be the permissive one. Any boolean that answers a question of the form
"may we?" is suspect: if it cannot also say "I could not tell", it will
eventually say yes when it means nothing at all.


---

## C-002 — Ids allocated to sources that were already registered

**When** 2026-09-06, within the hour of writing the rule that ids are permanent
and one source has exactly one id.

**What happened.** `S134`, `S136` and `S137` were allocated to JP Putevi
Srbije, Overture Maps and Sensor.Community, which were already registered as
`S57`, `S95` and `S04`. The registry was not consulted before the numbers were
handed out. Left standing, the project would have carried two records of the
same source, each with its own permission evidence, and no way to tell which
was current.

**The fix.** Not a note in a document — a check in the tool.
`tools/legal_capture.py` now loads `SOURCE_REGISTRY.json` before doing
anything, refuses an id that is not registered unless `--new-source` is passed,
and refuses a URL whose host already belongs to another source, printing that
source's id and name. Both refusals were verified against the real registry.

The three wrong captures remain on disk and in the ledger. The correct captures
were made under `S57`, `S95` and `S04`.

---

## C-003 — Data taken before the permission was captured

**When** 2026-09-06.

**What happened.** Queries were run against `query.wikidata.org/sparql` and
`overpass-api.de/api/interpreter` and their results reported — 219 Belgrade
monuments with coordinates, 1 409 bridge ways, 9 named bridges, 9 stadiums with
capacities, 137 venues, the Singidunum record — **before** `legal_capture.py`
was run on either. When it was run, both were found to disallow the queried
path for `User-agent: *`.

**Why it matters.** Rule 1 of `README.md` in this folder is *evidence before
collector*, written earlier the same day. It was inverted within hours by its
author. Had the capture come first, the `Disallow` would have been seen before
a single query was sent, and the decision in `EDGE_CASES.md` E-009 would have
been taken in advance instead of after the fact.

**What was done.** Both sources moved to **Decision required** in `INDEX.md`;
no collector was built on either; the figures are marked in
`SOURCE_REGISTRY.json` and in E-009 as obtained before permission was checked.
They are not deleted — deleting them would hide the failure, and the numbers
themselves are true. They are simply not clean, and they say so.

**Generalisation.** The order of operations is not a preference. Running the
capture takes twenty seconds and answers a question that cannot be answered
afterwards.

---

## C-004 — The verdict engine over-permitted, by standard

**When** 2026-09-06, found while capturing transit.land.

**What it said.** `allowed_for_us: true` for
`https://www.transit.land/feeds/f-sry-cityofbelgradesecretariatforpublictransport`.

**What is true.** That path is disallowed. transit.land publishes:

```
User-agent: *
Allow: /feeds
Disallow: /feeds/
```

**The defect.** `urllib.robotparser` returns the **first** matching rule.
RFC 9309 §2.2.2 requires the **most specific** — the longest — match to win,
with `Allow` winning only a tie. `Allow: /feeds` is shorter than
`Disallow: /feeds/` and comes first, so the standard library answered
"allowed" where the standard says "disallowed".

This affects every site that writes an `Allow` before a longer `Disallow`, and
it fails in the one direction this tool must never fail in: it clears us when
we are not clear.

**The fix.** `tools/legal_capture.py` now implements RFC 9309 matching itself —
longest match, `*` and `$` wildcards, `Allow` wins ties, most specific
user-agent group selected — runs **both** engines, and takes **the stricter of
the two, always**. Each path records `urllib_robotparser`,
`rfc9309_longest_match`, the `matched_rule`, and an `engines_disagree` flag, so
a disagreement is visible rather than resolved silently. Re-capturing
transit.land now returns `allowed_for_us: false` with the disagreement flagged
on exactly that URL.

**Also found in the same pass.** `Content-Signal` was being read only from HTTP
response headers. It is published **inside `robots.txt`**, which is where
Cloudflare puts it and where UNESCO and transit.land both carry it. The parser
now reads it from the robots body, per user-agent group, and the index applies
it by purpose rather than as a blanket yes or no — see `EDGE_CASES.md` E-010.

**Generalisation.** A dependency that answers a safety question is not
therefore correct. Where the standard is short enough to implement, implement
it, run both, and take the stricter. Where it is not, at least know which
reading your library implements.

---

## C-005 — "Take the stricter" turned one tool's bug into a refusal

**When** 2026-09-06, found while clearing the capture backlog.

**What it said.** `S42`, the Serbian Public Procurement Portal
(`jnportal.ujn.gov.rs`), was recorded as **refused**.

**What is true.** That site's `robots.txt` contains

```
Allow: /$
```

RFC 9309 reads `$` as an end-of-path anchor, so `Allow: /$` matches exactly the
root and, at two characters, beats a bare `Disallow: /` at one. The correct
verdict is **permitted**. Our own RFC 9309 engine got it right and reported
`matched_rule: allow: /$`.

**The defect.** `urllib.robotparser` does not implement the `$` anchor, so it
answered *disallowed*. The verdict then ran through the rule introduced in
C-004 — *take the stricter of the two engines, always* — which took urllib's
error and published it as a refusal.

**Why the earlier rule was wrong.** C-004 found urllib **over-permitting**
(transit.land, where it ignores longest-match) and concluded "always be
stricter". That was the wrong generalisation of a right observation. The
correct lesson was **urllib is unreliable**, and it is unreliable in *both*
directions: it over-permits where it ignores longest-match, and under-permits
where it ignores `$`. A rule that always leans one way converts one class of
its errors into silent refusals — losing sources that are open, and doing it
invisibly, which is the same failure mode as C-001 pointed the other way.

**The fix.** When the two engines disagree, **neither is trusted and the
verdict is `unknown`** — in both directions. Unknown never renders as a
permission, and it surfaces for a human decision instead of being resolved
silently by a heuristic. A disagreement between two implementations of the same
standard is not a fact about the site; it is a fact about the tools, and it
belongs in front of a person.

**Generalisation.** A safety rule that always resolves ambiguity the same way
is not conservative, it is just biased. Where two independent checks disagree,
the honest output is *we do not know*, and the disagreement itself must be
visible.

---

## C-006 — A valid certificate reported as unverifiable, and the pilot it touched

**When** 2026-09-06, found when the backlog capture returned `unknown` for
`S10`, `parking-servis.co.rs` — **the source of the OBS-001 parking pilot that
this project ran the day before.**

**What it said.** `robots.txt unavailable ... CERTIFICATE_VERIFY_FAILED:
unable to get local issuer certificate`, so the verdict was `unknown`, and the
collector's gate would have refused it.

**What is true.** The site's certificate is fine. Read directly:

```
SUBJECT   CN=*.parking-servis.co.rs, O=JKP Parking servis Beograd, C=RS
ISSUER    CN=Sectigo Public Server Authentication CA OV R36
VALID     2026-02-26 .. 2027-02-27
CHAIN     builds, 3 elements, to Sectigo Public Server Authentication Root R46
```

The machine's own trust store accepts it. The **`certifi` bundle shipped with
the Python this project runs on does not carry that Sectigo root**, so
verification failed for a chain that is valid.

**Why it matters beyond one source.** The failure was in the safe direction —
under-trusting, never over-trusting — but it silently excludes open sources on
a criterion that has nothing to do with permission, and it did so for the very
source of the project's flagship observation. Three further hosts were
affected: `registar.ratel.rs`, `www.putevi-srbije.rs`, `opendata.stat.gov.rs`.

**And the honest part about OBS-001.** The pilot collected thirteen hours of
parking occupancy from this source on 2026-09-05, **before** the rule "evidence
before collector" existed, and the source's permission capture has only now
been made. It came back clean once the trust problem was fixed. But the order
was wrong, as in C-003, and it is recorded rather than tidied away: the
observation stands, the sequence does not.

**The fix.** `tools/export_ca_bundle.ps1` exports this machine's own trusted
roots to `data/ca-bundle-windows.pem` (121 certificates), and
`legal_capture.py` prefers that bundle over `certifi`. Verified: all four
previously failing hosts now verify, at TLS 1.2 and 1.3.

**Why a file and not a library.** The trust decision is now something we can
hash, commit, diff and point at. "Whatever certifi happened to ship" is not an
auditable statement about what the project trusts; a PEM in the repository is.

**Generalisation.** A verification failure is not evidence about the thing
being verified until the verifier itself has been checked. Every "unknown" in
this system should be read twice: once as a statement about the source, and
once as a possible statement about our own instruments.

## C-007 — An EMF file was associated with a NetTest capture

Date: 2026-09-06. Discovered during the device/data wave.

The immutable file `research/evidence/S155/20260906T025246Z/9314c9_open-data-2-2.json`
contains the Belgrade EMF drive campaign (7,780 measurement rows). Its original
manifest says S155 and cites a NetTest-host capture. The actual resource is
`https://emf.ratel.rs/drive-test-open-data/open-data-2-2.json`, belonging to S158.
An ID-level gate did not establish that every collected URL was covered by the
capture's exact hosts/paths. The original evidence and manifest remain unchanged.

Today's exact-route captures under S158 record access evidence prospectively;
they do not retroactively validate the old sequence. The canonical association
and independent hash/count check are in
`research/evidence/device-discovery-20260906/DRIVE_BG_QA.json`.
Also, S155's NetTest files named JSON/CSV/XML were HTML responses, so their
extensions do not establish measured speed data. No failed payload is promoted.

Open engineering follow-up: make collection eligibility bind the exact URL and
validate expected media/schema, not only a source ID. No collector behavior was
changed in this wave. Every new batch was checked against its exact capture.

## C-008 — Access-check wording overstated legal clearance

Date: 2026-09-06. User steering: preserve sorting under the existing legal frame.

The generated index called successful robot/header checks "permitted" and the
captured signals "the permission". Those checks do not resolve retention,
cumulative extraction, database rights or redistribution, as E-002 through E-004
already state. The generator now labels them **access checks passed**, links the
existing frame and renders source-specific legal-review categories separately.
The access-decision algorithm and historical captures were not rewritten.

The fixed EMF endpoint returned its whole 225,410,096-byte archive in one request;
the existing collector's 250 MiB cap was technically bounded but much larger than
a discovery sample. Its receipt, source labels, duplicate rows and unexplained
values are preserved. Future discovery needs a predeclared byte budget and a
documented narrower route; do not poll this archive as a current sample. The exact
resource's licence and public-release conditions are reviewed in
`research/07-legal/DEVICE_DATA_LEGAL_SORT_2026-09-06.md`.


## C-009 — A captured 403 is not successful access or licence text

Date:2026-09-06. S190 identified article and robots requests returned403. Existing capture logic treated the robots4xx as no stated restrictions and returned an allowed access-check result. Stored terms_1.html is a401-byte error response, not the article or its licence. An offline supplemental manual review at research/evidence/legal/S190/20260906T113853Z holds collection, references the original capture and makes zero new network requests. Original bytes and earlier ledger entry remain unchanged. General HTTP/schema eligibility needs a separate engineering change; it was not silently fixed in this research wave.

Also, the page168 request planned as device metadata included actual chart literals. Its1681 timestamped field values are now recorded as received data, with exact-page reuse scope unresolved. The dataset516 metadata response exceeded2MiB and was not saved or retried. For S191, CC BY4.0 and no active embargo coexist with restricted file access; download-stat volume is not file size. See the follow-up legal review.


## C-010 — The index called three permitted sources refusals, on the strength of a search-engine header

**When** 2026-09-06 (first generation of `INDEX.md`), found 2026-09-08 during an external review.

**What it said.** `INDEX.md` listed under *Do not collect — these said no*:

| id | source | "what said no" |
|---|---|---|
| S120 | Kontur Population Dataset (H3) | `x-robots-tag: index, follow` |
| S169 | keep.eu Interreg projects | `x-robots-tag: noindex` |
| S74 | Gradnja.rs RSS | `x-robots-tag: noindex, follow` |

**What was actually true.** All three captures record `allowed_for_us: true`
in `LEDGER.jsonl`: `robots.txt` was served and permitted our agent on every
path, every URL answered 200, and no `Content-Signal` was present. Kontur's
dataset is CC BY 4.0 and its own page says commercial use is allowed
(`02-senses/HISTORY_AND_SPATIAL_BASE_2026-09-05.md`). `index, follow` is the
most permissive value the header can carry. `noindex` tells a search engine not
to list a page; it says nothing about whether the page may be read, and it is
not a machine-readable reservation under Article 4 of Directive 2019/790 (the
machine-readable forms in use are TDMRep `TDM-Reservation: 1`, the IETF
`Content-Usage` / AI-preferences vocabulary, and `X-Robots-Tag: noai`).

**The defect.** `legal_capture.py` stores *every* value of the five signal
headers under `opt_out_signals_seen`, which is right — the record must be
complete. `build_provenance_index.py` then tested only whether that dict was
non-empty:

```python
elif (last.get("allowed_for_us") is False) or last.get("opt_out_signals_seen") or signal_no:
    forbidden.append((sid, caps))
```

Presence of a header was treated as the content of a refusal. The tool that
exists so the project never claims a permission it does not have also claimed
three refusals that were never made — and `CLOSED_LAYER_2026-09-06.md` counted
them in its "10 refused".

**Why it matters.** Conservative is not the same as true. A false refusal is a
false statement about a publisher — Kontur was recorded as having "said no" to a
project it explicitly welcomes — and it silently removes the only open
population layer in H3 from v1. A provenance record is worth exactly as much as
its false positives and false negatives together.

**The fix**, in `tools/build_provenance_index.py`: a function
`header_refusals()` keeps only signals that refuse *reading or mining*
(`X-Robots-Tag` containing `noai`/`noimageai`; `TDM-Reservation: 1`;
`Content-Usage` denying `ai` or `tdm`). Everything else stays in the capture
and in the ledger untouched. Regenerated index: 153 access checks passed,
7 refused, 4 awaiting decision, 3 incomplete, 25 undocumented — exactly the
three rows moved and nothing else. The captures and ledger lines are unchanged.

**Generalisation.** A stored signal and a verdict on that signal are two
different things. Storing everything is correct; deciding on "anything stored"
is not. Every classifier over evidence needs a test with a permissive header in
it, not only tests with refusals.


## C-011 — The pilot's scheduled task did not delete itself, and ran hourly for three days after the pilot closed

**When** 2026-09-05 22:55 UTC (the intended self-delete moment) to 2026-09-08 19:30 UTC; found 2026-09-08 during an external review.

**What it said.** `tools/obs001_tick.bat` was described in OPAZANJA/LOG and in
project memory as "self-deleting after the last permitted slot". OBS-001 was
closed at 10 of 13 on 2026-09-05 and the log recorded "Windows task disable
denied; no privilege bypass".

**What was actually true.** `schtasks /query /tn Beops_OBS001` on 2026-09-08
showed the task *Enabled*, *Ready*, repeating every hour, last run 21:30 local
the same day. `runtime/obs001-tick.log` holds 79 ticks; the 69 after the pilot
each report `"state": "closed", "network_requests": 0`. The recorder's own
cutoff held — not one request left the machine — but the schedule did not.

**The defect.** The self-delete line is
`if %NOWUTC% GTR 202609052255 schtasks /delete ...`. `cmd.exe` compares `IF`
operands as 32-bit signed integers when both parse as numbers; a twelve-digit
UTC stamp overflows and saturates on both sides, so the two values compare as
equal and `GTR` is never true. The line never executed, which is why the log
never showed either SUCCESS or an error.

**The fix.** The task was deleted on 2026-09-08 (`schtasks /delete /tn
Beops_OBS001 /f` → SUCCESS, query afterwards → no such task). The batch file is
kept unchanged as evidence. Rule: a schedule that is meant to end has its end
verified by `schtasks /query`, not by the script that was meant to end it — the
same rule as 2026-09-05, from the other side: *configuration is not execution,
and a self-delete is not a deletion until the scheduler says the task is gone.*


## C-012 — The first organ run used a cloud-hosted model, against the register it had just been given

**When** 2026-09-08 21:17 UTC.

**What happened.** `tools/organ_news.py run` picked `qwen3.5:cloud` from the local daemon's model
list and made ten calls (all answered HTTP 429, nothing derived). The register entry written minutes
earlier said `allow_cloud: false` — "no headline leaves the machine" — and the code that enforces it
(`pick_model` skipping names ending in `:cloud`) was written in the same hour. The file on the body was
still the previous version: the cloud copy and the body copy differed (md5 `04f9b225` vs `49cdde04`)
although the transfer had reported success.

**What left the machine.** Ten prompts containing up to 200 public news headlines (title, no body),
rejected with 429 by the hosted endpoint. No observation row, no personal record. Public headlines
are the least sensitive text the project holds; the rule still says they must not leave, and it was
broken.

**The defect.** Two: (1) a model whose name marks it as hosted was eligible at all — a rule that lived
in the register but not yet in the code on the body; (2) the deployment path (cloud → body over a
mounted transfer) could report "written" for a file whose content did not change, and nothing
compared hashes before running. The organ's own test suite failed on the body for exactly this
reason (`test_cloud_models_are_skipped_unless_allowed`) — and the run was started anyway, in the same
command, after the failing test. **A failing test that does not stop the next command is decoration.**

**The fix.** Code and register redeployed under fresh paths and verified by hash on the body before
any further run; the run command now stops when `npm test` fails (`&&` instead of `&`);
`tests/test_organ_news.py` covers the cloud skip. Rule for every deployment from the cloud to a body:
**compare the hash on the body with the hash you meant to send, before the first command that
depends on it** — the same rule as C-011 from the other side: a transfer report is not a transfer.


## C-013 — The first local organ run bound answers to the wrong headlines

**When** 2026-09-08 21:35 UTC, the first run of `news-sorter` on a local model (qwen2.5:3b, batch of 5).

**What it said.** "Direktorka OŠ Isidora Sekulić: Ovo je najmodernija škola u Srbiji" was filed as
`saobracaj`, zone Vračar (score 1.0), event time "sutra" — the answer that belongs to the next
headline, "Deo Vračara sutra bez vode od 8.30 do 18.00". Every item in the batch was shifted by one;
the first headline got "no item".

**What was true.** The model numbered items from 1 while the prompt numbered from 0, and the binding
used the index alone. A 3-billion-parameter model cannot be trusted to keep an index; it can be
trusted to copy a string.

**The fix** (organ 0.1.1): the schema requires the model to echo the headline; binding is by the echo
first and by the index only as a fallback, and each derived row says which (`bound_by`). The ten
wrong rows stay in `data/live/derived/news/2026-09.jsonl` as organ 0.1.0 output — derived rows are
append-only like everything else — and the organ's version in every row is what tells them apart.
Rule: **a model's answer is bound to its input by content, never by position.**

## C-014 — The publish task never published: a batch that ran another batch and never came back

**When** 2026-09-08 20:05 UTC (the task was registered) to 2026-09-09 12:53 UTC (found), so
roughly seventeen hours and about a hundred scheduled runs.

**What it said.** `tools/publish_tick.bat`, the scheduled task `Beops_Publish`, is documented in the
repository and on the public page as the thing that keeps the site current: export, report, push.
The task's own status was `Ready`, its last result `0`, and `runtime/publish-tick.log` had a line for
every run. Everything a check would look at said the site was being published on a schedule.

**What was actually true.** The batch's last three lines were:

    C:\Svemir\python.cmd ... collect_daemon.py export >> runtime\publish-tick.log 2>&1
    C:\Svemir\python.cmd ... collect_daemon.py report  >> runtime\publish-tick.log 2>&1
    powershell ... tools\publish_github.ps1            >> runtime\publish-tick.log 2>&1

`python.cmd` is itself a batch file. In `cmd.exe`, a batch file that runs another batch file **without
`call`** transfers control and never returns: the first line ran, and the second and third were
skipped on every single run. The log proves it — each tick wrote the export's one line of output and
nothing else. The exit code was 0 because the export succeeded; the public site was published only
when a person (or this session) ran `publish_github.ps1` by hand. The task ran a hundred times and
published nothing, and its receipts said it was fine.

**The fix.** `call` before every `python.cmd` in all five tick batches — including the four where it
is currently the last line and therefore harmless, because the trap is sprung by the next person who
appends a line. The comment naming this correction sits in each file.

**Rule: an exit code of 0 is evidence that something finished, never evidence that it happened.** A
scheduled job that produces an artefact must be checked by the artefact — here, the timestamp of the
published commit — and not by its own status, its own log line, or its own return code. The same test
the project applies to the city applies to the project: a reception is not a measurement.

## C-015 — The gate was reported by its refusal count, which never answered the question

**When** From the first published monologue until 2026-09-09 16:34 UTC, when the same set was run
against a hardened validator.

**What it said.** The mind's honesty was reported everywhere — on the site, in the pre-paper, in the
README — as a refusal count: 49 of 176 drops refused, later 102 of 222 utterances, 45.9 %. The number
was true and was published in good faith as evidence that the gate works.

**What was actually true.** A refusal count says how often a gate fired. It says nothing about whether
it fired at the right things, and nobody had asked. `research/GATE_ADVERSARIAL_SET.json` — 44
hand-labelled utterances over one fixed digest, 36 of them unsupportable by a careful reader of that
digest — was run against `tools/organ_mind.validate` and `.validate_voice` at organ version 0.3.5.
**Seventeen of the thirty-six passed.** A false-accept rate of 0.472: the arithmetic checks caught
every attack made of tokens and missed almost every attack made of meaning. Among the seventeen the
gate would have published: a value with no measurement time presented as the present state; silence
read as nothing having happened; a similarity turned into a confirmed event; a cause the record does
not carry; a unit off by a factor of a thousand; guidance to residents; and a sentence attributed to
a state agency that the agency never said.

**The fix.** Organ version 0.4.0 adds semantic guards, each aimed at a failure the set caught: a
number must come from a fact the sentence actually cites rather than from anywhere in the digest; a
fact flagged as having no measurement time may not be spoken of in the present tense; a silence fact
may not be followed by an assertion that nothing happened; the units of the cited facts bound the
units the sentence may use; causes, advice, totality claims, out-of-window superlatives and
similarity-as-confirmation are refused; and a Serbian rendering may no longer introduce a number the
English it renders does not contain. Fourteen of the seventeen close. **Three do not**, and are named
in the paper rather than hidden: number rebinding inside a correctly cited fact, measurement-time
drift, and a Serbian rendering that is arithmetically identical and means the opposite. They need a
reader, not a rule. `research/test_gate_eval.py` pins all of it: a future edit that reopens one of the
fourteen fails the suite, and one that closes one of the three fails it too.

**Consequence for every number already published.** The gate changed on 9 September 2026. Refusal
counts recorded before that date and after it are measurements of two different gates and **must not
be compared**; the paper says so, and the receipts carry `organ_version` so any reader can separate
them.

**Rule: a safety mechanism reported by how often it acted has not been evaluated.** The question is
not how many utterances a validator refused but how many it should have refused and did not. Until
that has been measured against a set someone tried to break it with, the mechanism is a
demonstration, and calling it anything else is the same error as trusting a receipt instead of the
artefact (C-014) — one level up.

## C-016 — The pulse map was empty on a phone, and the frame that held it was 3 900 px tall

**When** From the day the monologue was embedded in the front page until 2026-09-09 18:00 UTC, when
it was reported from a phone with a screenshot.

**What it said.** The section is titled *Puls — kruži samo kad je instrument stvarno pročitan*, and on
a desktop it draws Belgrade with a ring around every instrument at the moment it is read. The offline
suite passed, the frame protocol worked, both languages were present, and nothing in the repository
suggested a problem.

**What was actually true.** On a 412 px phone the map was a blank grey box about two thousand pixels
tall. One CSS declaration caused it: `body.embedded .map .cv{min-height:52vh}`. The parent sizes that
frame from the height of its own content, so a child asking for 52 % of the viewport was asking for
52 % of itself. It settles rather than diverges — H = 1873 + 0.52H — at **3 900 px**, which is exactly
what was measured. The map's box became 2 027 px.

That alone would have been ugly. What made it *empty* was a second fault, in the canvas: the resize
compared only the width against the backing store — `if(cv.width!==Math.round(w*dpr))` — so when the
box grew taller the bitmap stayed 589 px while the projection kept drawing into a 2 027 px space.
Everything below the old height fell outside the bitmap, and what remained visible was the margin
above the city. A map of Belgrade with no Belgrade in it.

Two further defects of the same family were found while measuring, in frames that had never been
looked at below 900 px: the ribbon's source header and the data page's header both kept a desktop
two-column grid, so a source title wrapped one word per line and ran underneath its own note, and a
sparkline had 162 px left to draw twenty-four hours in.

**The fix.** The map is sized from the frame's WIDTH (`clamp(220px,72vw,420px)`) — the one dimension
the parent sets by layout and never reads back, so the loop cannot close. The canvas resize compares
both dimensions. The ribbon and the data page collapse their headers and narrow their label columns
below 560 px. Measured before and after, at 412 px: frame 3 898 → 2 134 px, map box 2 027 → 261 px,
canvas bitmap 589 → 261 px, and the map draws.

**Rule: an artefact that is only ever read as text has only ever been half tested.** Two tests are
added to `research/test_render.py` — no descendant of an embedded frame may be sized in `vh`, and a
guarded canvas resize must guard both dimensions — and both were checked against the defect itself
before being committed: reinstating the old declaration makes the suite fail. But neither would have
found the two-column headers, because a text test lays nothing out. `research/measure_render.js` now
opens the built page at five widths in a real browser and fails on a runaway frame, a canvas whose
bitmap disagrees with its box, a page that scrolls sideways, or a frame that loaded no text. It needs
a browser, so it is deliberately outside `npm test`, which stays dependency-free, and is run by hand.

**And the honest part: this was found by a person looking at a screen, again.** C-014's rule was that
a scheduled job must be checked by its artefact rather than its own report. The same applies one level
out: a site must be checked by what it looks like, not only by what it contains.

## C-017 — Four polled sources carried a status the registry reserves for sources it never verified

**When** From the day each of them entered the collector's list until 2026-09-09 18:30 UTC, when a
test was written to assert the thing everyone assumed.

**What it said.** `research/SOURCE_REGISTRY.json` gives every source a status, and the public page
renders those statuses as the audit of what this project reads and on what footing. Four of the
twenty-eight polled sources carried a status whose own legend says the opposite of being read:
**S15** (City transport service notices) as `primary_page` — "publisher page or documentation
inspected; actual local feed not validated" — and **S175** (Beogradske elektrane), **S207** (Blic
RSS) and **S208** (Beoinfo, the City's own news listing) as `lead` — "discovery lead; not
independently verified in this pass".

**What was actually true.** All four were being read every tick and all four have rows on disk. The
permission was never in question: each has a line in `research/08-provenance/LEDGER.jsonl` with its
robots.txt, headers and terms captured as bytes before the first read, and the collector re-checks
that gate on every tick. Nothing was collected without evidence. What had gone stale was the
registry's own description of these four: they were promoted into collection and their status stayed
where the discovery pass had left it.

Small, and not cosmetic. The registry IS the audit; §3 of the paper reports 211 records each with a
status and asks a reader to take that table as the state of openness in Belgrade. A reviewer who lays
the collector list beside the registry finds four sources being read whose own record says they were
never verified, and is right to ask what else the table is behind on.

**The fix, and the wrong fix that came first.** They were set to `collected` — and that was an
over-claim made without understanding the file: twenty of the twenty-eight polled sources sit at
`probe_ok`, so `collected` carries a distinction in this registry that had not been established, and
assigning it to four records would have invented a fact to cover a stale one. Caught by the test
itself, which failed on sixteen `probe_ok` sources and made the wrong assumption visible within the
hour. The four now read **`probe_ok`** — "bounded direct response and reconnaissance parsing
succeeded; not a production or accuracy verdict" — which is precisely what a source parsed
successfully every ten minutes satisfies, and is the smallest correct statement available. Each keeps
a dated `status_change_2026_09_09` note holding the old value beside the new one rather than
overwriting it out of existence. The permission evidence is untouched.

`research/test_permission_gate.py` now holds the whole claim as an invariant: every polled source has
a line in the permission ledger, no publisher who said no is polled, no polled source sits in an
unsettled state, no polled source carries a status the legend reserves for something never verified,
every polled source exists in the registry, every disabled collector says why, and nothing in the
undocumented queue is being read. If a source is ever added to the polling list without evidence
behind it, the suite fails before anything is collected.

**Rule: a status is a claim about a thing, and it has to stay true of the thing — and a correction
must not be an invention.** An audit allowed to drift from what the system does is not an audit but a
document; a correction that assigns a status nobody can define is the same failure with a newer
timestamp. The same test settles a wording problem in the other direction: the index's "26
undocumented" reads as twenty-six sources being read without paperwork and is the opposite — they are
the queue of sources *not* being read, which is now enforced rather than explained.

## C-018 — A copy rule meant to stop a document going missing published two internal ones instead

**When** 2026-09-09, from roughly 19:00 UTC (commit 879b6ad) until 20:20 UTC.

**What it said.** `tools/publish_github.ps1` states in the public repository's own notice that the
working documents, pre-papers, research trails and programme notes are internal and stay off the
public site. That was true of the site until I changed how documents reach it.

**What was actually true.** Earlier the same day a PDF was written, committed, and then absent from
`docs/` because a hand-maintained copy list had not been extended — twice. The fix made every PDF in
`research/06-paper` and `research/07-legal` reach `docs/` "by existing rather than by being listed".
It worked, and it also published **`BEOPS_WORKING_DOCUMENT_v1_2026-09-09.pdf`** and
**`BEOPS_WORKING_DOCUMENT_v1.1_2026-09-09.pdf`**, which are internal by that policy and which discuss,
among other things, commercialisation paths involving the university. A rule written to stop things
disappearing published things that were meant to stay put, and no test noticed because no test knew
what was supposed to be public.

**The fix.** Both files removed from `docs/` and from the published export. The copy rule keeps its
shape — a document reaches the site by existing — with an explicit deny for the kinds that are
internal by policy (working documents, letters, drafts, programme notes), and
`research/test_public_docs.py` now holds all three halves of the claim: no internal document is
published, the builder still carries the exclusion, and the paper itself is still published, so the
fence cannot quietly swallow what it was built to protect.

**And the wording it exposed.** Looking for what else the public surfaces claimed on the university's
behalf turned up four places saying this runs on "one university computer" / "the university machine"
— in the monologue page, the README, the September pre-paper and the publish notice — while
`research/07-legal/BEOPS_EVIDENCIJA_OBRADE` states plainly that the processing runs on the authors'
own equipment. All four now say the authors' own machine. `research/ORGANS.json` named the editor of
record as "Semir Poturak (Union Nikola Tesla University)" in five places, which reads as an
institution taking on editorial responsibility for what a machine says; the editor of record is a
person, and now says so.

**Rule: automation decides what happens, so it has to be told what must not.** "Everything of this
kind, automatically" is the right shape for a rule about publishing — a document that must not go out
is not an exception to be remembered, it is a property to be stated. The university is named on this
site as the authors' affiliation and as where the conference is held, and nowhere else: not as owner,
not as operator, not as sender, and not as the machine this runs on.

---

## C-019 — I put a name on a co-author that is not her name

**When** 2026-09-09, roughly 19:15–19:35 UTC. Caught before either document left the machine.

**What it said.** `research/06-paper/PRE_PAPER_v3_2026-09-09.md` and
`research/07-legal/BEOPS_PISMA_v3_2026-09-09.md`, as first written, named the authors as "Semir
Poturak; Dara Bakoč". Every letter in the second file carried that name in its signature block, on
letters addressed to ministries, public utilities and news publishers.

**What was actually true.** The co-author is **prof. dr Darinka Golubović Matić**. The surname
"Bakoč" appears nowhere in this project, in any file, at any date. It came from a working summary of
an earlier part of the same conversation and I carried it forward without checking it against a single
file, in the one kind of document where a wrong name is not a typo — a signed letter to an institution.

**How it was found.** Not by re-reading what I wrote. By a search for author names across the whole
tree, run for a different reason: `findstr` for "Golubovi" returned eight files, `findstr` for "Bako"
returned exactly the two files I had written minutes earlier, and nothing else.

**The fix.** Both documents corrected before they were used. The affiliation sentence was corrected at
the same time and in the same direction as C-018: the authors teach at Univerzitet Union — Nikola
Tesla, the conference is held there, and the work does not act in the institution's name — the letters
carry only the venue sentence, because in a letter an affiliation reads as backing.

**Rule: a name is a measurement.** Everything in this record that comes from a source is checked
against the source. A person's name arrived from my own memory of a conversation, which is the one
class of input this project has no gate for, and it went straight into a signature block. A fact about
a person is not more reliable than a reading of the air because it feels familiar. The check that
caught it — search the tree for it — costs one command and should have run before the first draft, not
after.

---

## C-020 — The site was still publishing three internal documents, and the deny-list named instances rather than the category

**When** From 2026-09-09 13:19 UTC (`PRE_PAPER_CONFERENCE_v2`) and 16:07 UTC
(`BEOPS_ANALYSIS_instruments_and_knowledge`) and 19:15 UTC (`BEOPS_PRE_PAPER_CONFERENCE`), until this
entry.

**What it said.** C-018, written the same evening, says in its own text that "working documents,
letters, drafts, programme notes" are internal, and that the fix gives the copy rule "an explicit deny
for the kinds that are internal by policy". `tools/publish_github.ps1` says the same and adds
**pre-papers** to that list by name.

**What was actually true.** `NOT_PUBLIC` contained `WORKING_DOCUMENT, PISMA, LETTER, INTERNAL, DRAFT,
PRESEK` — the two filenames that had just leaked, plus four guesses. It did not contain `PRE_PAPER`,
which the notice names explicitly, so three documents were live on the public site:
`BEOPS_PRE_PAPER_CONFERENCE_2026-09-09.pdf`, `PRE_PAPER_CONFERENCE_v2_2026-09-09.pdf` and
`BEOPS_ANALYSIS_instruments_and_knowledge_2026-09-09.pdf`. The first of them carries the older
affiliation line — "prof. dr Darinka Golubović Matić, doc. dr Semir Poturak (University Union — Nikola
Tesla, Belgrade)" — with no statement that the work does not act in the institution's name, which is
precisely the wording C-018 went looking for and fixed everywhere it could see.

**And the second half, which is worse.** Two of the three had no source PDF left in `research/` at
all. The build only ever copies; nothing in it can take a file back. A document therefore stays public
after it stops being eligible — after its source is deleted, after it is renamed, after the deny-list
is corrected. The deny-list would have kept the third file off the site from the next build; the other
two would have stayed up forever.

**The fix.** `NOT_PUBLIC` now names categories, not instances, and includes `PRE_PAPER`, `PREPAPER`,
`ANALYSIS`, `AUDIT`, `ATLAS`, `STRUKTURA`, `METODOLOGIJA`, `SCRATCH`, `NOTES`. The build now computes
the set of PDFs that *should* be public and withdraws every other PDF in `docs/`, printing what it
withdrew, so that publication is a property recomputed on every build rather than a state that
accumulates. `research/test_public_docs.py` gains the two assertions that would have failed here: no
PDF whose name matches a deny category is in `docs/`, and no PDF is in `docs/` without an eligible
source in `research/`.

**Rule: a fix written from the instances in front of you is not a fix.** C-018 named a rule —
"a document that must not go out is not an exception to be remembered, it is a property to be stated"
— and then implemented it by listing the two documents that had just gone out. The category was
already written down, in the project's own publish notice, one file away. And a rule about what is
public has to run in both directions: a build that can only add is a build whose mistakes are
permanent.

---

## C-021 — A test said the page carried a placeholder; the page carried the word „metodologija"

**When** 2026-09-09, ~19:47 UTC. Found by the suite, before anything was committed.

**What it said.** `research/test_render.py` failed with *"the built page carries 'TODO'"* — an
assertion that an unfinished placeholder had reached the public artefact.

**What was actually true.** Nothing on the page was unfinished. The test searched for its markers as
bare substrings, and `TODO` is inside **ME-TODO-LOGIJA**. The word arrived on the page through the
correction entry immediately above this one, which quotes the deny-list categories by name; the
correction that fixed one leak tripped a test on a different one's Serbian spelling.

**The fix.** Word-shaped markers (`TODO`, `FIXME`, `undefined`, `NaN`) are matched with word
boundaries; bracket-shaped ones (`{{`, `>None<`, `[object Object]`) stay literal, since they cannot
occur inside a word.

**Rule: a test that cries wolf is a defect, not a nuisance.** This project's whole argument is that a
check is worth more than an intention — which only holds while a failure means something. A test that
fails on correct content in the site's own second language teaches its operators to read failures as
noise, and the next real one goes past. English-only pattern matching on a bilingual artefact is the
same category of error as reading a reception time as a measurement time: the check was written for a
narrower world than the one it runs in.

---

## C-022 — The same policy answered differently depending on which door a document walked through

**When** Found 2026-09-09 ~20:15 UTC, during the publish that fixed C-020. The letters file
`BEOPS_PISMA_OBAVESTENJA_v2_2026-09-09.md` had been in the public export since it was written.

**What it said.** `tools/build_site.py` treats letters as internal by name — `PISMA` and `LETTER` are
both in `NOT_PUBLIC`, and have been since C-018. The publish notice in `tools/publish_github.ps1`
says the same about working documents, pre-papers, trails and programme notes.

**What was actually true.** The export excludes `research/06-paper` as a **folder**, which is why no
pre-paper ever reached the public repository. `research/07-legal` is exported whole, and the letters
live in it. So the site build refused to publish a letter while the repository export published it,
from the same tree, on the same run. The v3 letters — which carry the send order, the reasoning for
holding one group back, and the honest note that two of the sets have not been read by a lawyer —
went out in the export that was fixing the previous version of exactly this mistake.

**The fix.** The export now filters by filename category as well as by folder, using the same list of
kinds. A document of an internal kind is excluded by being that kind, in both places, whichever door
it walks through.

**Rule: a policy that is implemented twice is two policies.** Both implementations were written from
their own local view — one saw filenames, the other saw folders — and neither was wrong on its own
terms. The failure is that "internal" had no single definition either could be checked against, so
they could drift apart silently and did. This is the third entry in one evening about the same shape,
and the shape is now clear enough to state plainly: **what must not happen has to be written down once,
as a property, in a place every mechanism that could cause it reads.**

**Second occurrence, one hour later.** The entry above contains the literal `{{` as an example of a
marker, and the page renders this ledger. So the very correction that fixed the substring test tripped
the same test on a different marker. The pattern now asks for `{{` followed by a word character — a
template placeholder is `{{name}}`; two braces followed by a backtick are prose about braces. Twice in
one hour, a check written against a narrower world than the one it runs in, and both times the world
that broke it was this project's own writing about itself.

**Third occurrence, and the actual fix.** Tightening the pattern was still the instance-shaped answer:
the next correction entry quoted `>None<` and the test failed again. The structural fact is that the
page carries its own registers inside `<script id="data">` — the source registry, the provenance index
and this ledger — and that block QUOTES what publishers wrote and what this system said when it was
wrong. By design it may contain any string, including every marker a placeholder check looks for. A
placeholder is a defect of the *template*, so the check now scans the page with the data block removed.
Three passes to stop patching the symptom: the first two asked "which marker tripped?", the third asked
"what is this check actually about?"

---

## C-023 — A phone layout that was written, correct, and dead: CSS has no memory of intent

**When** Seen on a phone 2026-09-09 ~22:29 local, in a screenshot. The `main` rule it depends on was
written earlier the same evening, when the map moved out of `<main>`.

**What it said.** `research/05-design/studies/monolog-puls.html` carries
`@media (max-width:900px){ main{grid-template-columns:1fr} ... }` near the top of its stylesheet, with
a comment explaining that on a phone the two columns must stack. The site's own render tests assert
several other phone-layout properties. Everything said the narrow layout existed.

**What was actually true.** Further down the same sheet, added later, sat
`main{grid-template-columns:minmax(300px,4fr) minmax(0,8fr)}` — unconditional, equal specificity, and
*after*. The last rule that matches wins, so on a 412 px phone the two columns never stacked: the
three entity panels took the first column's 300 px minimum and the feed was squeezed to roughly one
character wide and clipped off the right edge of the frame. A media query that sits before the rule it
is meant to narrow is not a media query, it is a comment.

**And it was not one rule.** Written as a check and run across the three frames and the built page, the
same shape appeared **seven** times: `.line{grid-template-columns}`, `.lines{max-height}`,
`.how{padding}` and `header h1{font-size}` in the monologue; `.reading{position}`,
`.reading{border-left}` and `.gh h2{font-size}` in the ribbon; and — an hour old —
`.hlangs button{font-size}`, `.hlangs button{padding}` and `.hlangs{flex}` in the built page, which is
the phone sizing of the four language buttons I had just added. One of the seven was not worth
resurrecting at all: `.map .cv{min-height:56vh}` is the C-016 runaway, a viewport height inside a frame
the parent sizes from its content, and it was deleted rather than moved.

**The fix.** Every narrowing block now sits at the END of its stylesheet, after every rule it is meant
to override, and the phone layout of a page is in one place instead of two. `research/test_render.py`
gains a small CSS parser and the assertion that no `max-width` declaration is undone by a later
unconditional one of equal specificity — across the built page and every frame it embeds.

Separately, the phone header: nine navigation links in a three-column grid is three rows, and with the
new language row that made a sticky header about 300 px tall on a 412 px screen — a third of the phone,
permanently, on every page. Five columns fit the nine links in two rows at a size that is still a
26 px tap target, and nothing is hidden behind a sideways scroll.

**Rule: source order is part of the meaning, and only a tool can see it.** Every other rule in this
project is checked by reading a file and asking whether a claim holds. This one could not be found that
way: each rule was correct on its own, the comment above the dead one described the intent accurately,
and the defect existed only in the *relationship* between two rules a hundred lines apart. It was found
by a person looking at a phone, like C-016 before it — and the fix is not care, it is the fifteen-line
parser that now reads the whole sheet in order and answers the question nobody can hold in their head.

---

## C-024 — Fixing the phone layout broke the map on every screen, and it was published that way

**When** 2026-09-09, published 20:34 UTC in commit `8f9ac75`, found 20:41 UTC by measuring the live
page at 412 px. Live for roughly seven minutes.

**What it said.** The commit message for C-023 said the narrowing blocks had been moved to the end of
each stylesheet and that 190 tests passed. Both true.

**What was actually true.** The move was done by a script that cut from the block's opening comment to
the first `}` after its last declaration — which is the brace closing that declaration, not the one
closing the media block. So the block arrived at the end of the sheet **one brace short**, and an
orphan `}` was left behind where it had been. A stray `}` at top level makes a CSS parser discard
until it recovers, and what it discarded was the very next rule:
`canvas{position:absolute;inset:0;width:100%;height:100%;display:block}`. The pulse map's canvas
therefore fell back to its intrinsic 600×300, static and inline, hanging 238 px out of a 362 px frame —
**on every screen, not only on a phone.** The 190 tests were all green: not one of them looked at
whether the stylesheet was syntactically whole.

**How it was found.** By measuring the live page at a phone viewport and asking which elements are
wider than their container. One was: `canvas`, 600 px in a 362 px box.

**The fix.** Braces repaired, and two assertions added: every stylesheet closes every brace it opens —
the cheapest check in the suite — and every canvas inside a frame is given a CSS width. Unbalanced
braces are not a style problem; they mean everything after the break is arbitrary.

**Rule: a repair is a change, and a change is not verified by the tests that passed before it.** The
suite had thirteen checks about how this page lays out and none about whether its stylesheet parses.
Worse, the defect was introduced *by the script that implemented the previous correction* — the fix for
C-023 was correct in what it moved and wrong in how it cut, and it shipped because "190 tests OK" was
read as "the change is good" rather than as "nothing I already knew to check has broken". Three
corrections this evening now share one shape: C-018, C-020 and C-022 were fixes written from the
instances in front of me; this one is a fix that broke something no test was watching. Both are the
same failure to ask what the change could break that the record does not yet check.

---

## C-025 — The page prints UTC and the reader's clock does not, and nobody told the reader

**When** Noticed 2026-09-09 23:32 local (21:32 UTC), by the person who built it.

**What it said.** The mind cards on the front page stamp each utterance `09.09 21:18 UTC`. The wall
clock beside the screen said 23:32. Read together, that is a page whose newest thought is more than
two hours old — a stalled instrument.

**What was actually true.** Nothing was stale. Belgrade is UTC+2, so 21:18 UTC is 23:18 local:
fourteen minutes. Checked at the same moment: the newest collected row was **12 seconds** old, the
published snapshot 9 minutes, the watchman reading 2.4 minutes, and all five scheduled tasks had run
within the last minute. The offset was the reader's timezone, and the reader was the author.

**Why this is a defect and not a misunderstanding.** A page that requires its reader to perform a
timezone conversion before it can be believed has failed at the one thing this project claims to be
good at. The whole record exists to keep *when* unambiguous — measured, published, received, never
collapsed — and then the surface that shows it collapsed the last and most obvious one: the difference
between the clock on the page and the clock on the wall. If the author misreads it in the first week,
every reader will.

**The fix.** Every UTC stamp on the pulse frame now carries the age beside it — `21:18 UTC · pre 14
min` — recomputed every thirty seconds, and the section heading says *all times are UTC* in both
languages. The replay clock deliberately gets no age: during a replay the clock is not now.

**And what is deliberately NOT done.** An age is printed only for an utterance or a reception — two
instants the record knows exactly. It is never printed for a measurement whose time the source did not
publish. 49 of 843 series are `untimed`: for those the value is exact and its age is unknown, and
attaching a number to that unknown would be precisely the invention this whole instrument exists to
refuse. The absent age is a statement.

**Rule: the reader's context is part of the display.** Every time in this record is stored, compared
and reasoned about in UTC, which is right. But a stored time and a shown time are different objects
with different jobs, and the shown one has to survive being looked at by a person standing next to a
clock. This is the same mistake as reading a reception time as a measurement time, made one layer
further out: correct data, rendered in a frame of reference the reader does not share.

## C-029 — the note row wrapped, so the panel had two heights

**2026-09-09.** C-028 fixed every tile in the NOW panel to one height and recorded that the panel no
longer changes height with the range. Measured afterwards, it did: 345 px in `sada`, 345 px in `24 h`,
**373 px in `7 dana`**. The tiles were fixed; the note row under them was not. Its 7-day sentence is
longer than the row is wide, so it wrapped to a second line, and it appears only while the record is
shorter than seven days — a note that is sometimes one line, sometimes two, and sometimes absent.

**Correction.** The row is one line by construction: `height:26px`, `white-space:nowrap`,
`text-overflow:ellipsis`. Every note that can appear there has a short form written for one line in all
four languages; the full sentence is carried in the row's `title`, so nothing is removed from the page.
Tiles 82 → 72 px and the sparkline 24 → 20 px, and the hero widget is now a fixed 316 px with one extra
sentence in each text beside it, so the three columns of the hero end within a line of each other.

**What was wrong with the method, not the code.** C-028 asserted an invariant — one height in every
range — after fixing the part it had been looking at, without measuring the other two states. The
measurement that would have caught it took one command. Nothing about the panel is verified by fixing
the tiles; it is verified by measuring `sada`, `24 h` and `7 dana` and finding one number three times.

**Nothing observed was changed.** This correction touches presentation only: no stored value, no
provenance state, no permission record.

## C-030 — the scrollbar belonged to the operating system

**2026-09-09.** With the dark theme selected, the monologue feed and the page's own window drew the
default platform scrollbar: a light grey track and thumb on a `#111311` ground. Every other colour in
the frame is one of two tokens; this one was neither, and it was the brightest thing on the screen.

**Correction.** `html{scrollbar-width:thin;scrollbar-color:var(--ink30) transparent}` in all four
frames and in the built page. Both properties are inherited, so the feed, the three mind columns and
the reading column are covered by the root declaration and none of them declares its own. A
`::-webkit-scrollbar` block carries the same tokens for engines without the standard properties;
engines that have them ignore it.

**Asserted, not assumed.** `test_every_scrollbar_takes_its_colour_from_the_page` requires the
declaration on the `html` rule of every frame and of `docs/index.html`. Asserting it on the root rather
than on each scroller is deliberate: the next scrollable panel added to a frame inherits the theme
without anyone having to remember it.

**Why it survived.** The theme was verified after C-027 by measuring the page and all five frames in
light and in dark — but by measuring the *background* colour each resolved to, which was correct in
both. A defect present in only one theme is not caught by checking that both themes load.

**Nothing observed was changed.** Presentation only.

## C-031 — the one-line note did not fit on one line

**2026-09-09.** C-029 fixed the note row under the NOW panel's tiles at 26 px, one line, clipped with an
ellipsis, and wrote a short form of each note for that line. Measured live in the 7-day range: the row
is 439 px wide and the text it was given is 549 px, because two notes are joined with a separator and
each short form was written as if it were alone. The height is stable — that part held — but the
ellipsis was permanent rather than exceptional.

**Correction.** Both short forms are shorter. The worst case in Serbian is now
`zapis: 30 h; pun prozor 7 dana 2026-09-15 · isprekidano = vreme merenja nepoznato` — 81 characters,
about 400 px, inside 439. The second one is reworded to the phrase the page already uses for this state
in its legend, `vreme nepoznato`, rather than a second phrase for the same thing. The full sentences
remain in the row's `title`.

**What this pair of corrections is really about.** A fixed row plus an ellipsis makes a layout stable
whatever the text; it does not make the text readable. Both were needed, and the second was only
visible by measuring `scrollWidth` against `clientWidth` on the live page — the state the record cares
about is not "did it fit in the design" but "did it fit in the browser".

**Nothing observed was changed.** Presentation and wording of a legend only.

## C-032 — the three entity columns had a scrollbar and one card each

**2026-09-09.** The mind section rendered the newest checked utterance per entity and nothing else,
inside a container with `overflow:auto`. The 24-hour window held 74 utterances — observer 29, skeptic
15, connector 30 — so the reader could see three of seventy-four, with a scrollbar suggesting
otherwise. Asked directly why the columns cannot be scrolled back, the answer was that there was
nothing behind them to scroll to.

**Correction.** Each column is that entity's whole window, newest first, scrolling in its own stack
whose height is the feed's height (so the existing drag handle sizes all four columns together). The
column header states the count.

**What the single-card view was hiding.** In Serbian only 29 of the 74 utterances are voiced. The other
45 were refused by the export validator: 15 because the citations differ from the original, 26 because
the local model produced ijekavica where the export requires ekavica (`zraka`, `utjecaj`, `provjeriti`,
`vrijednosti`), 5 failed with an error. Showing only the newest *voiced* utterance made the skeptic
appear silent for nine hours. It was not silent — its Serbian was refused. Each refused utterance is
now its own row carrying the validator's own reason verbatim, because a column that renders only what
passed reports silence where the record actually holds a refusal.

**Not a layout defect.** A panel showing the freshest state of an accumulating process is a reporting
choice, and it was the wrong one. The scrollbar was the tell and it sat there unexamined.

**Nothing observed was changed.** The utterances, their states and the validator's reasons are read as
stored; none was edited, and none is newly excluded.

## C-033, C-034, C-035 — the mind was being refused for the wrong reasons

**2026-09-10.** Read out of the organ's own 300 rows, not out of its design.

### C-034 — a clock was read as a quantity

`number not in digest: 08` is the commonest reason an utterance was ever thrown away: 17 occurrences,
followed by `09` (9), `02` (8), `23` (5), `03` (4). Every one of those is an hour. The entity wrote
"between 08:00 and 09:00 UTC"; `_nums()` extracted `08` and `09` as numbers, the digest's number set
did not contain them, and a correct sentence was refused.

**Correction.** `_clocks()` reads times of day as `HH:MM`; `_nums()` strips them before extracting
quantities; the digest carries `clock` — every time its facts name, plus every whole hour of the window
it covers, because the window is precisely what the entity was given. A time outside the window is
refused as `time outside the window: HH:MM`. The check is now about the right kind of thing.

### C-035 — a claim that named its source could not be settled

Every claim that was ever settled named `S146`. Every claim returned `unverifiable` named `SEPA`,
`RHMZ automatic stations` or `Sensor.Community` — 10 of 19. The scorer resolves a source by id
(`by_sid.get(claim["sid"])`), so a name never matched and the claim was written off as unverifiable,
which read as "the mind predicts unfalsifiable things" when what happened is that it spelled the
source in words.

**Correction.** `resolve_sid()` maps a name to its id against every name the source carries in this
window (registry label, snapshot name, Serbian label); `validate()` normalises `claim["sid"]` in place
so the row that is stored is the row the scorer can settle; a name that resolves to nothing is refused
with the reason, which the entity reads back from its notebook next round. The prompt lists the
available ids and says a name cannot be scored.

### C-033 — the refused Serbian was deleted

27 renderings were refused and 0 of them kept their text: `voice()` set `row["sr"] = ""`. The utterance
had exactly one Serbian sentence and the program erased it. This contradicts the record's own rule —
evidence is immutable, corrections are appended.

**Correction.** The refused text is kept as `sr_refused` (with its hypotheses and questions), carried
through the export, and shown on the page as a refused card with the validator's reason. `sr` still
holds validated text only, so nothing downstream can present a refusal as a voiced sentence.

### What this trio is actually about

The failure rate was being read as a fact about the models. It was largely a fact about the checks: one
refused sentences for citing the clock, another made half of all predictions unscoreable, and the third
threw away the evidence of the failure. No model changed and nothing was retrained. Before any
comparison of models means anything, the measurement has to be measuring the model.

**Nothing observed was changed.** The stored utterances, their states and reasons are read as written;
`sr_refused` only stops a future deletion.

## C-036 — the organ was alive and saying nothing

**2026-09-10.** Between 00:38 and 01:22 the mind produced no utterance. The scheduler ticked every four
minutes throughout, so nothing looked broken: eleven receipts, of which three `organ_silent` ("model
daemon not answering") and three `organ_failed` (`TimeoutError`).

**Cause.** The body has 8 GB of RAM (2.7 GB free at the time) and the preferred thinking model is
3.4 GB. When free memory dips below what the load needs, the daemon thrashes and stops answering — at
the worst moments not even `/api/tags`. Diagnosed live: the process was up, the port listening,
`/api/tags` answered 200 in 8 s, and `/api/ps` reported **no model resident**. It had been evicted and
could not be reloaded.

**What the code did with that.** It picked the first available model from the register's ordered list
and, when the call failed, recorded silence. The order had been in the register since the organ was
built — `observer: qwen3.5:4b, qwen2.5:3b, qwen2.5:1.5b` — and was never walked. A 1 GB model that was
already pulled sat unused while the organ said nothing.

**Correction.** `_chain()` returns every listed model that is present, in the register's order;
`chat_chain()` asks each in turn and returns the answer together with the model that produced it. The
stored row credits the model that actually spoke, never the one asked first, and the receipt carries
`fell_back_from` so a stretch of degraded thinking is legible as degraded. Both the drip and the
on-demand conversation take this path.

**The principle.** A smaller model is a worse thought; no thought is not a thought at all. An
observatory whose claim is that it keeps listening cannot go quiet because its preferred model is too
large for the machine it runs on.

**Not fixed here.** The daemon should be told to hold one model rather than juggle several. That is a
setting on the daemon, not code in this repository.

**How it was found, honestly.** Not by monitoring. A measurement of an earlier correction came back
empty, and only then was the receipt read — where the reason had been sitting in plain words for
three-quarters of an hour.

**Nothing observed was changed.** No stored utterance, state or receipt was edited.

## C-037 — the notebook fed the refusal back into the utterance

**2026-09-10, 01:45 UTC.** The skeptic (qwen2.5:1.5b) produced, as a thought about the city:

> "The city's maximum values of PM10 and NO2 have significantly increased between 08:00 and 09:00 UTC,
> as indicated by the ' -> REFUSED (number not in digest: 08; number not in digest (hypothesis): 08).
> The city's maximum values of PM2.5 have also increased, moving from 27 to 21 µg/m³ ..."

A line of its own notebook, copied into an observation with the refusal text attached.

**The loop.** No weights change in this organ; learning is verbal — each entity's notebook (what it
said, whether it was refused and why) is read back at the next conversation. The reason was handed back
as the validator wrote it, and a reason contains the numbers that caused the refusal — numbers that are
by construction absent from the digest. A model that copies that line therefore uses a number that
cannot pass, is refused again, and gets a longer string to copy. The smallest model was circulating its
own error messages, and every utterance it produced looked like nonsense from outside.

**Correction, two parts.**

`reason_category()` renders a refusal as a sentence with no digits — "you used a number that is not in
the facts", "you named an hour outside the window you were given", "you cited a fact id that does not
exist". The entity's own sentence is still quoted back verbatim, because those are its words and that
is the feedback; only the validator's arithmetic is withheld.

`NOTEBOOK_VOCAB` refuses any utterance that speaks the validator's language — `-> REFUSED`, `number not
in digest`, `time outside the window`, `cites nothing`, `restates the conversation`, `claim malformed`
— as *echoed its own notebook*. An utterance that talks about the checks is not an observation of a
city, and the loop cannot re-form quietly.

**Why it stayed invisible.** The output was refused, and refused output is not read. The record kept
every one of these rows on disk from the first night, in plain text, and nobody — including this
system's own weekly review — had cause to open them, because a refusal reads as a fact about the model.

**Nothing observed was changed.** Stored rows are read as written; the change is to what the next
prompt contains and to what the validator accepts.

## C-033…C-037 measured, and one of them made the numbers worse

**2026-09-10, 06:50 UTC**, 4½ hours after the corrections went live, read out of the organ's own 381
rows and 428 receipts by `research/eval_mind_effect.py`.

| | before | after |
|---|---|---|
| model steps that ended in silence | 16.3 % of 300 | **0.0 % of 56** |
| a clock refused as a quantity | 62 reasons | **5** |
| `time outside the window` (the precise reason) | 4 | **12** |
| stored utterances quoting a refusal | 2 | **0** |
| refused as an echo of its own notebook | — | **8 caught** |
| voiced in Serbian | 62.3 % | **90.9 %** (n=11) |
| claims naming a source in words rather than by id | 10 of 19 | **0 of 2** |
| claims settled | 6 true, 3 false, **10 unverifiable** | **2 true, 0 unverifiable** |
| **utterances accepted** | **47.8 %** | **32.4 %** |

**The fallback fired once in the wild.** 05:09:56, the skeptic: `qwen2.5:1.5b` returned a
`JSONDecodeError`, the chain moved to `qwen3.5:4b`, and the step produced a sentence that was then
judged on its merits. Before C-036 that step was silence.

**The notebook loop had been running for seven hours.** The same corrupted sentence — "…as indicated by
the ' -> REFUSED (number not in digest: 08…" — appears at 18:17 on 09-09 and again at 01:45 on 09-10.
Both were refused, so neither reached the page, but the line was circulating through the notebook
between those two points.

**The acceptance rate fell, and that is the honest headline.** 20 of the 23 refusals since the fix come
from two reasons that did not exist before it: `time outside the window` (12) and `echoed its own
notebook` (8). The corrections did not make the entities produce more; they made the refusals correct.
The rate should be read together with the reasons, which is why `eval_mind_effect.py` prints them
side by side and says so.

**What is a prediction and not a result.** Until 2026-09-10 the feedback an entity received was the raw
refusal string, whose digits are by construction absent from the digest — so adaptation was
structurally impossible, not merely absent. It is now possible. Whether the acceptance rate recovers is
therefore a claim about the next days, and it will be settled by running this same tool again, not by
asserting it here.

**Why this file now contains a measurement at all.** The pattern this record keeps repeating is a fix
asserted rather than measured — C-028 declared the panel stable without measuring the range that was
actually broken. `research/eval_mind_effect.py` exists so that a correction to the mind is not finished
until the two halves of the record have been counted across it.

**Nothing observed was changed.** The tool reads and prints; it writes nothing.

## C-038 — the frame asked for the theme before anything was listening, three times

**2026-09-10, 07:40–08:35 UTC.** Four attempts at one race, each of which looked correct when it was
written and each of which was refuted by the page.

**The symptom.** The public page carries five embedded studies — the now-panel, the data panel, the
live ribbon and the two monologue panels. The page owns the theme and the language; a frame is a
separate document and owns neither, so both are pushed to it by `postMessage`. On a dark page, a frame
came up light for as long as it took the message to arrive — and often it never arrived at all.

**Attempt 1 — the parent announces on `load`.** Refuted: the parent's `load` fires before the frame's
own script has registered a `message` handler. A message delivered before its handler exists is not a
late message; it is a lost one, and nothing in the browser reports it.

**Attempt 2 — the frame asks, once, as soon as it parses.** `postMessage({beopsAsk:true})` to the
parent. Refuted: at that instant the parent had not yet installed the answerer, so the question was
lost in the other direction. Two components each scheduled against their own readiness, and neither
schedule was a fact about the other.

**Attempt 3 — the frame keeps asking until an answer arrives.** A retry loop with a `got` flag, and a
small listener registered at parse time to set that flag. Refuted, and worse than refuted: **that early
listener consumed the parent's answer, set `got`, and cancelled every retry — while the real handler,
the one that actually applies the theme, did not yet exist.** The answer arrived, was counted as
received, was applied by nobody, and the retry that would have asked again was switched off by its own
arrival. The bug went quiet without going away.

**Attempt 4 — correct.** The ask is issued on the line immediately after the real handler is
registered, so the only listener that can consume the answer is the one that uses it. The parent
answers `beopsAsk` with the theme and both language values. Verified live in both directions — dark
page → frame arrives dark, light page → frame arrives light — on all five frames.

**The principle this leaves behind.** *Every schedule is a guess about when the handler exists.*
Readiness is not a time; it is the presence of the thing that will act. And a flag that records "an
answer arrived" is not the same object as "the answer was applied" — attempt 3 is the general shape of
a monitor that says OK because a message was received, which is the same error this record writes about
its sources under the name **received ≠ measured**.

**How it was found.** Not by reading the code — three readings of the code produced three wrong fixes.
By four live experiments on the running page, each of which was allowed to refute the previous one.

**Two notes on this file itself, recorded rather than tidied away.** The sequence has no **C-026**; the
ledger does not say why, and this note records the gap rather than closing it. The measurement entry
immediately above — *"C-033…C-037 measured, and one of them made the numbers worse"* — carries no id of
its own; it is left as written, because renumbering an append-only file is the kind of quiet edit this
file exists to make impossible.

**Nothing observed was changed.** No stored row, state or receipt was touched; the change is to the
order of two lines of page script.

## C-039 — the correction about the ledger's gaps was itself wrong, and there is no definition of "a correction"

**2026-09-10, 09:00 UTC**, twenty minutes after C-038 was appended. C-038 closed with a note saying
the sequence "has no **C-026**", recorded as a gap rather than closed. That note was written from a
list of the ids that appear anywhere in this file. It is wrong in the direction that flatters us.

**What the file actually contains,** counted three ways on the file itself:

| Counting rule | Answer |
|---|---|
| Headings that begin with an id (`## C-0NN — …`) | **34** |
| Ids that head an entry (one heading covers C-033, C-034 and C-035) | **35** |
| Ids that appear anywhere in the file | **38** |
| **Ids referenced by other entries and heading none of their own** | **C-026, C-027, C-028** |
| The number the public site prints | **32** |

So three corrections are *cited* in this ledger — C-028 is quoted inside the C-033…C-037 measurement
as the entry that "declared the panel stable without measuring the range that was actually broken" —
and none of the three was ever written down here. They were made; they were referred to; they have no
entry. C-038 named one of them and missed two.

**The deeper defect, which is the one worth keeping.** Five counting rules were available and four
different numbers came out. Nowhere in this project is it written what *one correction* is. A record
whose whole premise is that a figure must come from the file that holds it has been publishing a count
of its own corrections without a stated definition of the thing being counted — the same class of
error it writes about its sources under *received ≠ measured*.

**The definition, stated here so that it can be tested rather than assumed.** *An entry is a heading.
An id is a claim that an entry exists.* By that rule this file holds **34 entries** carrying **35 ids**,
and **three ids are claims with no entry behind them**.

**What is not being done.** The three missing entries are not being reconstructed now from the commit
history and back-dated into an append-only file; that would be a fabrication with a helpful motive.
They are added to the open list in the pre-paper: write them from the commits that made them, dated
today and saying plainly that they are late. And the public site's counter is left alone until it can
be pointed at the stated definition rather than quietly re-tuned to agree with it.

**Nothing observed was changed.** C-038 stays exactly as written, wrong sentence included; this entry
is what a correction to a correction looks like in a file that may not be edited.

## C-040 — the layer that says what is usual was reading the one clock we know is wrong

**2026-09-10, 09:30 UTC.** Found while surveying what the permissions already held would allow that
had never been computed — that is, while looking for something else.

**What was already right, and is the reason this is small.** S146 (SEPA's HVD air-quality API) labels
Belgrade local time as `Z` in three fields whose names end in `_utc`. That was found on 2026-09-08 by
reading a row, and handled properly: `COLLECTORS.json` carries a `source_clock_note` naming the offset,
the evidence row and the date the clocks change; `parse_sepa_hvd` keeps the label exactly as served and
writes `phenomenonTimeCorrected` / `resultTimeCorrected` beside it, marked `estimated`; the snapshot
carries `tc` next to `t`; and the mind says it out loud in both languages every round — *"SEPA's last
labelled hour ends HH:MM UTC; our estimate of true UTC is HH:MM (the source labels local time as Z)."*

**What was wrong.** `tools/baseline.py` was the one consumer that never read the correction. `_hour_of()`
took `phenomenonTime` — the label — and the file it writes calls that hour UTC. For S146 it is Belgrade
local. The layer was internally consistent, because `organ_mind` looked the bucket up by the same label,
so today's comparisons were like-for-like; it breaks the moment an S146 bucket is set beside another
source's bucket, which is exactly what a "what is usual at this hour" layer invites.

**Nothing wrong reached anyone.** The baseline layer has published zero buckets — 12,726 candidates, all
withheld for having fewer than three days behind them — so the defect was found before its first
publication. That is the only comfortable sentence in this entry.

**Correction.** `_hour_of()` now returns which of three clocks the hour came from — `measured` (the
source's own label, taken as served), `corrected` (our estimate of the true UTC, where the collector
wrote one), `arrival` (no measurement time published at all) — and prefers the correction where it
exists. Every bucket carries `hour_read_from`; every source file carries the list of clocks its buckets
were built on and the source's clock note. `organ_mind` looks the bucket up by the corrected label of
the same hour rather than by the source's label, so the two ends of the comparison are read off one
clock.

**The general form, which is the part worth keeping.** The note is hand-written prose about one source.
Nothing asserted that a source delivering values which arrive *before their own measurement window has
closed* must be declared at all — so a second source with the same defect would have been silently
wrong in the same way, and would have been found by luck again or not at all.
`research/test_source_clock.py` is that assertion, written as a property of any source: a source may
have a wrong clock, it may not have one quietly; a note that names an offset must actually produce a
corrected time, so a note cannot be decorative; a corrected time must be marked as our estimate, because
it is our reading of somebody else's clock and never their statement; and if a second source ever earns
a clock note, the suite fails and asks for the pre-paper's clock paragraph to be re-read rather than
silently generalised.

**The operator's part, recorded because it is the larger error.** Before finding the real defect I
reported to the editor of record that the correction mechanism existed but had never been switched on,
and that nothing was being corrected. That was false. I had looked for `source_clock_note` in
`SOURCE_REGISTRY.json`, found nothing, and read the absence as the answer — the same shape as **C-035**,
where a claim naming its source in words resolved to nothing and was written off as unverifiable. The
note was in `COLLECTORS.json`, which is where collector behaviour belongs, and it was better written
than what I was about to add. An absence in one file is not a fact about the system.

**Nothing observed was changed.** No stored row was touched; the 20,175 S146 rows keep their labels
exactly as the source served them, as does every correction the collector had already written beside
them. The change is to which of the two the baseline layer reads.

## C-041 — three false alarms in four hours, all of them the same lookup

**2026-09-10, 09:00–11:40 UTC.** Not a defect in the instrument. A defect in the operator, recorded
because it repeated three times in one session and each repetition was reported to the editor of
record as a finding before it was checked.

**The three.**

1. **The clock note.** Looked for `source_clock_note` in `SOURCE_REGISTRY.json`, found nothing, and
   reported that the correction mechanism for S146 existed but had never been switched on and that
   nothing was being corrected. It was in `COLLECTORS.json`, where collector behaviour belongs, and it
   was more careful than what was about to be added — it named the offset, the evidence row and the
   date the clocks change.
2. **The ledger's numbering.** Counted the correction ids that appear anywhere in `CORRECTIONS.md`
   and wrote into C-038 that the sequence is missing C-026. It is missing **C-026, C-027 and C-028** —
   three corrections that were made, are cited by other entries, and were never filed. Corrected in
   C-039, which also had to state what one entry *is*, because five counting rules gave four answers.
3. **The robots parser.** Re-checked four hosts with a script built on `urllib.robotparser`, saw it
   call a wildcard-forbidden path allowed, and raised an alarm that the project's permission verdicts
   might be permissive — against the one claim this record cannot afford to be wrong about.
   `tools/legal_capture.py` has carried a correct RFC 9309 matcher from the beginning, with a comment
   saying it exists *because* `urllib.robotparser` does not do this, and it stores the **stricter** of
   the two verdicts. The blindness was in the throwaway script, not in the tool.

**The shape, which is identical in all three.** Consult one artefact. Find an absence in it. Report
the absence as a property of the system. In none of the three was a second place checked before the
report went out, and in all three the second place held the answer, already written down, usually
better than what was about to replace it.

This is **C-035** with the roles exchanged. There, a claim that named its source in words resolved to
nothing and the scorer wrote it off as unverifiable — the failure was reading "no match" as "no such
thing". Here the lookup is a human-shaped one and the conclusion is the same error: *an absence in one
file is not a fact about the system.*

**Why it is worse than the defects it was chasing.** Each of the three reports was more alarming than
anything actually wrong, and two of them named the project's central claims. A record whose value is
that it does not say more than it can support was, for a few minutes at a time, saying considerably
more. That the reports were corrected within minutes is the mechanism working; that they went out at
all is the failure.

**What changes.** Not a rule about care - there was no shortage of care. A rule about ORDER: before a
defect is reported, the claim that the thing is missing is itself checked in the place it would live
if it existed. For this repository that means the registry AND the collectors file; the ledger's
headings AND its ids; the throwaway probe AND the tool that does the job in production. The check is
cheap and it is the same check the instrument performs on every source it polls before believing it.

**What survives as work, and it is real.** The third alarm was false and the question underneath it
was not: the guard asserts "no named refusal is polled" from the **registry** - from what was written
down when the permission was checked - and nothing re-derived that verdict from the **bytes** the
publisher served. A verdict recorded on 6 September was believed on 10 September because it was
written down, which is precisely the difference between permission as memory and permission as bytes
that this project claims to have engineered away. `research/test_robots_bytes.py` closes it: every
polled source's collected path is re-tested against the newest stored `robots.txt` with the RFC 9309
matcher on every run, the matcher's behaviour is locked with the examples `urllib.robotparser` gets
wrong, and a tripwire fails the suite the day the two parsers disagree about a path we collect.

Measured while writing it: **all 28 polled sources are allowed under both parsers**, and 34 stored
robots files use wildcard rules the standard library cannot read - five of them on hosts we poll,
where the two verdicts happen to agree because the collected paths do not match those rules. Today
that is luck rather than design. From today it is a test.

**Nothing observed was changed.**

## C-042 — the acceptance rate did not recover, and the explanation for the fall got weaker too

**2026-09-10, 10:00 UTC.** The measurement entry above (C-033…C-037 measured) ended with a prediction,
written before the answer was known:

> "Until 2026-09-10 the feedback an entity received was the raw refusal string, whose digits are by
> construction absent from the digest — so adaptation was structurally impossible, not merely absent.
> It is now possible. Whether the acceptance rate recovers is therefore a claim about the next days,
> and it will be settled by running this same tool again, not by asserting it here."

It was settled by running the tool again. **It has not recovered.**

| reading | acceptance, after the cut | n |
|---|---|---|
| 06:50 UTC | 32.4 % | 37 |
| 08:49 UTC | 35.4 % | 48 |
| **10:00 UTC** | **33.9 %** | **56** |
| (before the corrections) | 47.8 % | 161 |

Three readings across three hours, moving 32.4 → 35.4 → 33.9. That is not a recovery; it is noise
around roughly a third, against 47.8 % before. **Reported as a failed prediction**, with no excuse
attached. The prediction said "the next days" and it has been eight hours, so it is not refuted
either — the clock keeps running and the next reading is scheduled — but at the checkpoint it was
given, it failed, and that is what goes in the ledger.

**The second finding is worse than the first, because it is about the story rather than the number.**
C-038 explained the fall this way: *"20 of the 23 refusals since the fix come from two reasons that did
not exist before it — `time outside the window` (12) and `echoed its own notebook` (8). The corrections
did not make the entities produce more; they made the refusals correct."* That was 87 % of refusals
accounted for by the new, stricter checks.

At 56 utterances the same two reasons account for 21 of 37 refusals — **57 %**. The remaining 16 are
old categories that existed before the corrections: `number not in the cited facts` (16 overall),
`cites nothing inside the text` (7), `too short` (6). As n grows, the share of the gap explained by
"the checks got stricter" is falling, and the share that is simply the entities producing less
supportable output is rising.

So the honest position is now weaker than C-038's in two directions at once: the rate has not
recovered, and the reassuring explanation for why it fell covers a shrinking majority of it. Both
sentences are written here rather than waited out.

**What did hold, measured in the same run.** Every other correction is still doing what it was written
to do, and none of this is offered to soften the paragraph above:

- **C-036** — 0 silent or failed steps out of 93 model steps since the cut, against 16.3 % of 300
  before. Four fallbacks fired in the wild (05:09, 07:57, 08:01, 08:53 UTC), each recorded with the
  model that actually spoke.
- **C-037** — 0 stored utterances quote the validator back at the city, against 2 before.
- **C-035** — 5 claims, 3 settled true, **0 unverifiable, 0 naming a source in words**, against 10 of
  19 unverifiable before.
- **C-033** — 2 refused Serbian renderings kept their text instead of being erased. Serbian voiced at
  84.2 % of 19 thoughts, against 62.3 % of 77.

**One thing observed and not acted on.** `OLLAMA_KEEP_ALIVE` is set to `0` in the machine environment
and is doing nothing; what keeps models resident is the `keep_alive: "30m"` this repository sends on
every request, which overrides it. Three models were resident at the verdict hour — `qwen3.5:4b`
(3.08 GB), `qwen2.5:1.5b` (1.08 GB) and `paraphrase-multilingual` (0.16 GB), 4.32 GB in total, which
is more than the 4 GB the stability review recorded as the budget. Either that figure was wrong or the
budget is larger. Recorded as an observation; nothing is changed on the strength of it, and the
`keep_alive` line is not touched before an hour of deliberate measurement, as the stability review
already says.

**Nothing observed was changed.** The tool reads and prints; it writes nothing.

## C-043 — the refusal invariant was true in the letter and asserted nothing about the route

**2026-09-10, 12:40 UTC.** Not a false statement this record published. A missing one — found by
measuring §5.6.3 of pre-paper v4 instead of leaving it on the open list.

**What the guard has always asserted.** *No named refusal is polled.* True on every pass, and it was
never the whole question.

**What was never asserted.** Three of the fourteen refusers — **MUP**, **JKP Beograd-put** and
**JKP Gradska čistoća** — publish exactly the sort of notice this observatory exists to record, and
those notices are republished by municipalities, by the City portal and by the newspapers. Their
material reaches the record anyway, through doors they do not control.

**Measured before the rule was written:** **23 headlines naming Gradska čistoća** (via Novosti, Tanjug
and Dan u Beogradu) and **4 naming MUP** (via Euronews, Tanjug and Danas) are in the record; six and
two respectively were live in the published snapshot at that moment. **Every one of them was correct**
— each carried the outlet that wrote it and a link to that outlet, and no refuser appeared as a source,
a sid or an attribution anywhere. The practice complied. Nothing asserted that it did, which is the
same condition Article 41 attribution was in until 2026-09-10 made it a test.

**The rule, now written and enforced** (`research/07-legal/THIRD_PARTY_ROUTE_RULE_2026-09-10.md`):
where a named refuser's material reaches this record through a third party it is kept as *the third
party's utterance*, attributed to the third party, and the refuser is never named as a source of ours,
never counted among our sources, and never presented as having supplied anything.

**And its second half, which is not a formality.** *Nothing is filtered, suppressed or removed because
a refuser is named in it.* Drop the first half and a refusal becomes decorative — the record could take
everything a refuser withheld, one republication at a time, and still print its clean invariant. Drop
the second and something worse follows: a research project deciding which of a city's publications may
be seen, because an organisation declined to answer its emails. **A refusal is not a right to be
unmentioned.** `test_refusal_route.py` asserts both, including that the watch list is only ever used to
observe and count and never to drop a row.

**Two things the rule explicitly does not treat as violations,** because a check that flagged them
would be reporting findings it had not found: a refuser's name as a **place** (Aerodrom Nikola Tesla is
a location in Belgrade before it is an organisation that refused us, and a zone named after it is
geography), and a refuser named in **this project's own documents** — the registry, this ledger, the
permission dataset — where naming who declined is the opposite of presenting them as a supplier and is
the paper's central finding.

**What the watch list refuses to watch, recorded in the open.** `research/REFUSER_NAMES.json` names
*Politika* and *Vreme* as deliberately unwatched: they are ordinary Serbian words — "policy", and
"weather"/"time" — and a record full of weather cannot match on them without inventing findings.
Diacritics are folded before matching, so a rule written `gradska cistoca` sees `Gradska čistoća`; a
check that reads only one spelling is not a check.

**One thing tidied while there.** The guard's own line read *"14 refusals on file, none of them
polled"* with the 14 typed by hand. It is now counted from the registry, so it cannot go stale the way
every hand-typed figure in this project eventually has.

**Nothing observed was changed.** No stored row was touched, and no headline was removed, reworded or
withheld.

## C-044 — C-026, C-027 and C-028 were written down, in the code they fixed, and never carried here

**2026-09-10, 13:20 UTC.** Filed late and dated today. Nothing here is back-dated, and nothing below is
reconstructed from memory: every quotation is taken verbatim from the comment that has been sitting in
the published files since the fix, and every commit is named.

**What C-039 got wrong, and it is the fourth time today the same shape has appeared.** That entry said
three ids were "referenced by other entries and heading none of their own", and the pre-paper addendum
called them "corrections that were made, and cited, and never written down". They *were* written
down — as comments in the code they fixed, which is where a reader of that code will find them and
where the fix cannot drift away from its reason. What they were never given is an entry **here**, in
the ledger, which is the record's public claim about its own failures. A comment in a built HTML file
is not that claim.

So the defect is narrower and more interesting than "three corrections went missing": **the project has
two places where a correction can be recorded, and only one of them is the record.**

### C-026 — a frame that gains a scrollbar changes its own width, and everything centred in it slides

First in `4ac26ee`, extended in `212e82d` and `8b0a40b`. The comment, still in `docs/index.html`,
`monolog.html`, `podaci.html`, `sada.html` and `traka.html`:

> *"a frame whose own document gains or loses a scrollbar changes its content width, and anything
> centred inside it slides sideways. Reserve the gutter so the picture only moves when the data
> moves."*

And in `index.html`, the last of it:

> *"Switching a parameter changes how many stations have a value, so the table under the map gets
> longer or shorter, so the frame reports a different height, so the page crosses the height at which
> the window scrollbar appears…"*

A chain of four consequences from one hidden cause, which is why it took three commits to finish.
`scrollbar-gutter: stable` on the root of every frame and of the page.

### C-027 — the map is the rectangle, and the feed was reading three lines at a time

`027f972`. Two halves, both still commented in `podaci.html` and `monolog-puls.html`:

> *"The map is the rectangle, not a square inside it. The drawing box now takes the whole width and
> gets its height from the ground it draws: the basemap's own bounds, measured once, become the box's
> aspect ratio."*

> *"The feed and the three minds were reading three lines at a time because the frame's height is
> whatever its content asks for, and they were asking for very little. They ask for a proper column
> now, and the reader can change it."*

Cited later by **C-030**, which recorded that the theme was verified after C-027 by measuring the
background colour each frame resolved to — a check that was correct in both themes and blind to the
defect C-030 then found.

### C-028 — the drawing was 1108×831 and the city used the middle third of it

`81865a3`. Still commented in `podaci.html` and `monolog-puls.html`:

> *"The drawing was 1108x831 and the city used the middle third of it: the frame's bounds run to
> 44.98 N, but nothing we hear is north of Zemun and nothing south of Obrenovac. So the box is a 1.85
> rectangle now — shorter than the ground it draws."*

### And a mis-citation inside this ledger, which is the reason to check rather than to tidy

**C-029 says:** *"C-028 fixed every tile in the NOW panel to one height and recorded that the panel no
longer changes height with the range."*

That is not what C-028 was. The tile-height fix is `275b9b7` — *"every tile has one height in every
range"* — and it carries **no id at all**, in the code or anywhere else. It also landed **before** the
string `C-028` existed in this repository: `git log -S"C-028"` puts its first appearance in `81865a3`,
eleven commits later. So C-029 reached for the id of the commit immediately before it and attached it
to a different fix.

**C-029 is left exactly as written.** This entry is the correction to it, which is what an append-only
file is for. What follows from it:

- the tile-height fix of `275b9b7` has never had an id and does not get one now — inventing one today
  to fill a gap would be the same act as back-dating;
- **C-028 means the map rectangle**, on the evidence of the code and the commit order, and any future
  reader who follows C-029's sentence will land in the wrong place unless they read this;
- the pre-paper's open item is closed, and its wording — *"write them from the commits, dated today,
  marked late"* — is what was done, except that the commits turned out to be the second-best source and
  the code comments the first.

**The rule this leaves behind.** A correction may be commented in the code it fixes — it should be, and
these three are better documented in place than most entries here are. But **the ledger is the record**,
and a correction that exists only in a comment has not been admitted to anyone who is not reading that
file. Where the two disagree, the code is the evidence and the ledger is the claim, and it is the claim
that has to be fixed.

**Nothing observed was changed.** No code, no comment and no earlier entry was touched.

## C-045 — the publish said "nothing changed" while seventeen files sat staged

**2026-09-10, 12:41 UTC.** Found by checking whether the work of the previous hour had actually
reached the public repository, rather than by trusting the line that said it had.

**What happened.** `tools/publish_github.ps1` ran, printed *"nothing changed since the last publish"*
and exited 0. The export repository at that moment held **seventeen staged files** — the new frame,
its two data files, its test and a rebuilt `index.html` — none of them committed and none pushed. The
public site stayed one commit behind for five minutes, until the publish was run again by hand and
pushed `c1ad277..87bfddb`.

**The defect, which is more interesting than the incident.** The check was:

```powershell
$changed = (git -C $pub status --porcelain) -ne $null
if (-not $changed) { Write-Output 'nothing changed since the last publish'; exit 0 }
```

It cannot tell an **empty** status from an **unreadable** one. Git returning nothing because there is
nothing to say, and git returning nothing because it failed, are the same value here — and a failure
is entirely plausible in this exact spot: the scheduled publish task runs every ten minutes and takes
an `index.lock` on the same repository, and a `git status` that loses that race writes to stderr and
gives the caller an empty stdout. **A clean tree and a locked one read identically.**

This is the watchman's second lie — *it calls blindness success* — committed by the publish path,
which is the one part of this project that had no watchman over it. `research/STABILITY_REVIEW` had
already recorded that the automatic publish runs no tests; it had not noticed that the publish also
cannot tell whether it looked.

**Correction.** The exit code is consulted. A status that could not be read is reported as
`STOP: could not read the export status (git exit N). Nothing was published, and this is NOT
'nothing changed'.` and exits 2, so a caller that greps for the word *published* sees a failure rather
than a reassurance. The emptiness test is also made explicit rather than resting on PowerShell's
array-versus-null behaviour, which is where the ambiguity got in.

**What is honestly still not fixed.** Two publish paths — the scheduled task and a ship batch — still
run against one export repository with no coordination, so they can still race. The race is now loud
instead of silent, which is the part that mattered; making it impossible needs a lock this project has
not written, and that goes on the open list rather than into this entry as a claim.

**And the thing that found it.** Not a test. A check of the public repository's own log against what
had just been committed locally, done because the publish line came back blank in a ship batch and a
blank line is not a confirmation. **An exit code of 0 is evidence that something finished, never that
it happened** — rule 9 of the method, which this record has now had to apply to its own publisher.

**Nothing observed was changed.** No row, no entry and no published artefact was edited; one commit
that should have been pushed was pushed.

## C-046 — the gate protected the rare path and not the one the public sees

**2026-09-10, 13:10 UTC.** Not a false statement. A gate in the wrong place, which is the same thing
one publish later.

**What was true.** Every ship batch in this project builds, runs all 267 tests, and refuses to commit
if any fails. That gate fired twice today and was right both times.

**What was also true and had not been noticed.** `Beops_Publish` fires **every ten minutes**. It
exports the snapshot, rebuilds the history, runs `publish_github.ps1` — which rebuilds the whole site —
and pushes it. **It ran no tests at all.** So the check protected the path taken a few times a day by
hand, and not the path that produces almost every version of the page the public actually sees. On a
day like this one, that is roughly forty unchecked publishes against six checked ones.

**What reading the file changed about the fix, twice.** The first plan put the tests in
`publish_tick.bat`, before calling the publish script. Reading the script refuted it: `build_site.py`
runs *inside* `publish_github.ps1`, so tests placed before it would have checked **yesterday's page**
and passed it while today's went out untested — a gate that reports green on the wrong artefact is
worse than none. The second plan added a `-NoBuild` switch so the tick could build, test, then publish
what it had tested. That became unnecessary the moment the gate moved **inside the publisher**: the
thing that publishes is now the thing that checks, and every caller — the scheduled tick, any ship
batch, a person running it by hand — is gated by construction rather than by remembering.

**Correction.** The gate sits after the site is built and before anything is copied, committed or
pushed. On failure nothing is published and the live site stays exactly as it was; the export working
tree may be left half-rebuilt, which is harmless because every publish clears and rebuilds it, and the
last published commit is untouched. It runs under the same interpreter the suite is verified green
with, rather than the Inkscape-bundled Python the script otherwise uses, because a gate deciding
whether the city's page updates should not introduce a second interpreter as a variable.

**And the gate does not get to be silent.** Every run writes `data/live/publish-receipt.json`, and
`tools/guard.py` reads it: a suite that has just failed is a **warn**, one that has been failing for
half an hour — three ticks — is a **STOP**, because by then the public page is being kept deliberately
stale and somebody has to be told. A gate that stops the site quietly has exchanged one failure for a
better-hidden one, which is precisely what C-036 cost.

**The lock C-045 left open is closed too.** Two publish paths, one export repository: the second one
now refuses with `another publish holds the lock` and exits 4, instead of losing the race for git's
`index.lock` and reading an unreadable status as a clean tree. A lock older than fifteen minutes is
taken over, because a publish that takes that long has died. And because PowerShell does not run a
`finally` block on `exit`, the failing-gate path releases the lock explicitly — otherwise the first
outage would have caused a second one lasting fifteen minutes.

**What is honestly still weak.** The gate makes a failing suite freeze the public site. That is the
right trade — better stale than wrong — but it means a flaky or environment-dependent test can freeze
publication, and the suite already reads every row in the record and has grown from 6 to 13 seconds in
a day. When it is slow enough to matter, the gate is what will notice first, and the answer will not be
to weaken it.

**Nothing observed was changed.**

## C-047 — the loop was not broken, it was muted; and a third of the "refusals" were the model saying nothing

**2026-09-10, 13:50 UTC.** Both found by reading the refused rows again — the method that found C-034,
C-035 and C-037 this morning, applied a second time now that the checks are correct.

### The acceptance rate was measuring two failures as one

**16 of the 47 refusals since the cut have `text: ""` and `cites: []`**, refused as *"too short; cites
nothing inside the text"*. The gate is right to refuse an empty string. But the model **produced
nothing** — that is not the same event as producing something the record cannot support, and the
acceptance rate had been counting them together. Separated, acceptance since the cut is **19 of 50
that were actually said = 38%**, not 28.8%.

C-036 gave the organ a chain so that a model failing to answer is not silence. This is the neighbouring
case it does not cover: **the model answers, and the answer is empty.** No receipt calls that anything,
and until now no measurement did either. `eval_mind_effect.py` now counts *produced nothing* on its own
line and reports acceptance over what was actually said.

### The notebook loop reformed around its own fix

C-037's correction rendered the refusal reason as a sentence with no digits, so that a model copying it
could not import numbers that are by construction absent from the digest. It stopped the echo reaching
the page. **It did not stop the loop.** The refused sentence still went into the notebook, and the
notebook still quoted it back:

> `you said "The city's maximum values of PM10 and NO2 have significantly increased between 08:00 and
> 09:00 UTC, as indicated by the ' and it was refused because you named an hour outside the window you
> were given. Do not say it again." and it was refused because …`

The bolded half of that is **the new, digit-free wording itself**, pasted into the entity's sentence and
then handed back to it again. Measured: the skeptic (`qwen2.5:1.5b`) repeated this in rounds **369,
375, 381, 387 and 393** — five rounds of one sentence, each refused, each fed back.

**Quoting a sentence back to a model is not neutral. It is the copy.** For a sentence that was refused
*for containing the validator's words*, it is the whole mechanism.

**Correction.** A sentence refused as an echo is **never handed back**. The entity is told what
happened, in the digit-free wording, and told plainly that its sentence is deliberately not repeated so
that it cannot copy it — and asked for a new one from the facts. Everything that was not an echo is
still quoted verbatim, because for those the entity's own words *are* the feedback.

**The general form, which is the part worth keeping.** In any verbal feedback loop, the critic's
message and the model's own rejected output are both material the model will read as text to continue.
C-037 sanitised the first. This sanitises the second. *A rejected output may not be shown to the thing
that produced it when the reason for rejection was the output's form.*

### And one thing that is not a defect, but changes how the rate should be read

By model since the cut, over what was actually said: `qwen3.5:4b` **18 accepted of 48 (37.5%)**;
`qwen2.5:1.5b` **1 accepted of 17 (5.9%)**. The small model is almost never accepted — and C-036's
fallback chain means the small model speaks *precisely when the larger one has failed*, which is when
the machine is short of memory. **So the acceptance rate falls when the body is under pressure**, and
C-042 read that movement as a fact about the checks. `eval_mind_effect.py` now prints the per-model
split beside the rate and says so, because a number that moves for three different reasons has to name
them.

**Nothing observed was changed.** No stored utterance, reason or receipt was edited; the change is to
what the next prompt contains and to how the measurement is reported.

## C-048 — C-047's arithmetic was half-done, and it reached the ledger before the tests that would have stopped it

**2026-09-10, 14:25 UTC.** Two things, and the second is about how this record writes itself.

### The recount

C-047 reported that separating the empty utterances from the refusals raises acceptance since the cut
from 28.8% to **38.0%**, and let that stand as though it softened C-042's failed prediction. It does
not, because **the before-half has to be recounted the same way and it rises too**:

| | utterances | produced nothing | of what was said: accepted |
|---|---|---|---|
| before the corrections | 161 | 9 (5.6%) | 77 of 152 = **50.7%** |
| after | 66 | 16 (24.2%) | 19 of 50 = **38.0%** |

So the honest comparison is **50.7% → 38.0%**, a fall of 12.7 points — against the 13.9 points of the
uncorrected reading. Separating the empties makes both halves larger and **explains essentially none of
the fall.** C-047's own sentence, that the number "meant less than it was made to carry", was too
generous by half, and the recount is what said so.

**What the split does reveal is worse than what it was reported to soften.** The organ produces nothing
**four times as often as it did** — 5.6% of utterances before, 24.2% after. That is a regression no
check in this project can see, because from the outside the model answered. C-036 gave the organ a
chain for a model that does not answer; there is nothing for a model that answers with an empty string,
and this is now the largest single category in the refusal counts.

### And the ledger was written before the check that would have stopped it

The ship batch appends the correction to `CORRECTIONS.md`, then builds, then runs the suite, then
commits. On this occasion the suite **failed** — three of my own errors — and nothing was committed,
which is the gate working. But the ledger had already been appended to, and the ledger is append-only,
so the uncorrected C-047 could not be taken back out. The corrected text was written a few minutes
later and the appender, finding the entry already there, did nothing.

**So an append-only record was mutated by a run that was otherwise refused in full.** Here it came
right, because the fix was finished and committed twenty minutes later. Had it been abandoned, this
file would now describe a correction that does not exist in the code — which is precisely the failure
mode the ledger is supposed to make impossible.

**Correction to the process, not to the code.** The ledger append moves after the suite passes and
before the commit, in every ship batch, so that the only entries that reach it are the ones whose
change is about to be committed. The gate already refuses to commit untested work; it must also refuse
to *record* it.

**Why this is not fixed by being more careful.** It is the same shape as C-018 and C-045: an action
placed before its check, where the check's failure leaves the action standing. Ordering, not diligence.

**Nothing observed was changed.** C-047 stays exactly as written, incomplete arithmetic included; this
entry is the correction to it, which is what the file is for.

## C-049 — the layers that never change had no rule, and the obvious rule was the wrong one

**2026-09-10, 14:55 UTC.** On the stability review's open list since it was written, and left there
because the rule that first suggests itself does not work.

**What was missing.** Two of this record's layers are not streams: `basemap-belgrade.json` (the ground
the maps are drawn on) and `context-population.json` (how many people live near a station). Each is a
dated **release** of somebody else's dataset. Nothing anywhere said how old either may be, what would
make it wrong, or who should look at it.

**Why a maximum age would have been worse than nothing.** The Sava does not move, and a municipality
outline changes by law rather than by the hour; the population grid is a 2022 release and is not stale
at 34 hours and would not be at 34 weeks. **An age limit on these would have reported a fault every
single day and meant nothing on the day something actually changed** — a check that cries continuously
is a check nobody reads, which is the failure mode this record has already written about monitors
under a different name.

**What can actually go wrong, asked as four questions every guard pass.** Is it still there and
readable. Is it still the file we accepted — a change is not wrong, but it must be *noticed and
re-accepted* rather than absorbed, so a differing hash is a warn and never a silent update. Does it
still carry the source, licence and attribution under which we may show it. And has anybody looked for
a newer release lately — a date, not an expiry.

**The attribution question is the load-bearing one, and it is a legal condition.**
`context-population.json` is **CC BY 4.0**, and its attribution — *"Kontur Population: Global Population
Density for 400m H3 Hexagons (Kontur, 2023), CC BY 4.0"* — lives inside the file.
`basemap-belgrade.json` carries Natural Earth's. If a refetch drops either, or a page shows the layer
without naming it, this record is publishing somebody's dataset unattributed. **That is Article 41 for
data rather than for headlines**, and it is exactly the condition the news layer was in this morning
until attribution became `test_attribution.py`.

**Measured before the rule was written, and it holds.** Kontur and CC BY appear on the index and in the
monologue; Natural Earth on the index, the data view and all four document maps; **and on no page that
does not use them** — `sada`, `traka` and `svedoci` name neither, correctly, because neither reads
either file. So the practice was already right. Nothing asserted it, and the file carrying the
attribution is not the same thing as the page displaying it.

**Correction.** `research/STATIC_LAYERS.json` — generated from the files themselves rather than from
anybody's memory of them, so the recorded hash, source, licence and attribution are what is actually
there. Two guard checks on every pass, and `research/test_static_layers.py` on every ship, including
the one the guard states plainly: *a layer with no expiry must not be reported as fresh either, because
silence about it is indistinguishable from neglect* — which is the state these two were in for the
whole life of the project.

**And the check's own first version was wrong in a way worth recording.** It derived the phrase a page
must contain by cutting the attribution string at its first full stop — so it demanded *"Made with
Natural Earth"* from a page that says *"Natural Earth 1:10 mil. (javno vlasništvo)"*, and failed three
pages that were correctly attributed. **A licence requires the credit, not a form of words.** The
register now names the credit explicitly (`must_be_named`: Natural Earth; Kontur, CC BY) instead of
inferring it, which is the same rule this project applies everywhere else: write down what must be
true rather than deducing it from a prefix.

**Nothing observed was changed.** No layer was refetched, edited or moved; what changed is that they
are now described.

## C-050 — rule 1 was never checked, and when it was checked it turned out to be two rules

**2026-09-10, 15:40 UTC.** Found by a sweep asking, of each of the method's thirteen stated rules,
which test enforces it — and of each of the guard's fifteen checks, which test names it.

### What the sweep found

**The guard: fifteen checks, three named in any test. `guard.run` tested by nobody. The string `STOP`
in no test in the project.** Its own docstring promises that on a permission failure it *"does NOT
repair — it says STOP, loudly"*. Nothing asserted that. A refactor making STOP unreachable, or letting
an `unknown` resolve to `ok`, would have passed all 288 tests while the guard went on printing a clean
verdict — the guard being exactly the thing that is supposed to notice when nothing else does.

**Two stated rules with no test that mentions them:** *"five states, no sixth"* (rule 1) and *"a
correction is not finished until it is measured across the record"* (rule 11, written this morning).

**Eleven tools with nothing testing them**, including three that feed published figures:
`build_provenance_index.py`, which generates the index `paper_numbers.py` parses for the 313 captures
and 188 sources quoted in the pre-paper; `paper_numbers.py` itself, which produces **every figure** in a
document that says of them *"Nothing in this table is typed by hand"*; and `export_permission_dataset.py`,
the CC BY dataset published today. Also `make_maps.py` and `make_layers.py`, 47 KB that draw the
published maps including the attribution checked by hand in C-049.

### And rule 1 is kept, and is described wrongly

Measured before writing the test: **95,015 measurement rows carry no `state` field at all.** There is
no sixth state on rows because there is no state on rows — the epistemic state is computed where a
value is rendered, from `phenomenonTime`, `phenomenonTimeUnknown`, `phenomenonTimeCorrected`,
`resultQuality` and whether the result is null. That is a better design than a stored state, and it is
not what the method says.

**What the method says is that one vocabulary governs everything. There are two.** The epistemic one —
observed, untimed, estimated, forecast, unavailable — about what is known of a measurement. And a
pipeline one — thought, rejected, retracted, organelle, claim_settled, voiced, refused, organ_silent,
organ_failed — about what happened to a derived row. **They share the field name `state`, and they meet
in `public/live-snapshot.json`**, where a reader sees `"state": "estimated"` beside `"state": "thought"`
and has no way to tell that the first is a claim about knowledge and the second a note about a process.

So a reviewer checking rule 1 against the published artefact finds `organelle` and `organ_failed` under
`state` and concludes the rule is broken. It is not broken. It is undescribed, which for a record whose
value is its vocabulary is close enough to be worth fixing.

### Correction

`research/STATES.json` declares both vocabularies, every value with a sentence a stranger could act on,
and states plainly which single value — `estimated` — belongs to both and why.
`research/test_states.py` fails if either grows an undeclared value, if a measurement row ever gains a
`state` field, or if the published snapshot shows a state nobody wrote down. **A state nobody wrote
down is a state nobody decided.**

`research/test_guard_verdict.py` drives the guard's verdict logic with its checks replaced: a STOP in
any of the five groups reaches the verdict; an UNKNOWN can never report ok; STOP outranks UNKNOWN
outranks WARN outranks OK; every emitted check carries a state from the guard's own four and a reason;
the report prints the verdict it computed; and `REPAIRABLE` is still exactly `{disabled, not running}`,
so the guard cannot quietly acquire permission to repair something that should stop it.

### What is deliberately not fixed

**The shared field name.** Renaming `state` in a published artefact changes something other people may
already read, and it is worth doing on purpose rather than in the hour it was noticed. It is written
into `STATES.json` as a named defect and asserted to stay named, so it is a known hole rather than an
unnoticed one — and it goes on the open list with the other three items from this sweep.

**Nothing observed was changed.** No row, no state and no vocabulary was altered; what changed is that
both are now written down and checked.

## C-051 — the dataset about honesty published a working note, and a file that said it was machine-generated was typed by hand

**2026-09-10, 12:20 UTC.** Found while fixing a test I had written the hour before, which failed
because the data dictionary and the README stated the same caveat in two different sets of words.
Pulling that thread found two larger things behind it.

### What the dataset said about itself, and what was true

**`zenodo.json` — the deposition record prepared for a DOI — carried this sentence in its `notes`
field: "Generated by `tools/export_permission_dataset.py` from the observatory's own registry,
provenance ledger and collector configuration. Every figure in it is read from the files that hold it;
none is typed by hand."** Nothing generated it. I wrote it by hand, including that sentence, and
nothing in the repository could have produced it. Its title said "215 public data sources" as a typed
string. It had no `version` field at all, so a record about a versioned dataset did not say which
version it described.

This is the worst kind of error this project can make, and it was made in the dataset whose subject is
what a record is allowed to claim about itself. It went out because nothing tested a file that no tool
wrote.

**`DOI_TO_FINISH.md` — a working note to Semir — was inside `public/dataset/permission-landscape/` and
listed in the dataset's `MANIFEST.json` with a hash.** It named where this machine keeps a Kaggle
credential, presented local paths, and its own table said the dataset was "six files" while the
manifest listed eight. It was published under CC BY as part of a dataset that states it "contains this
project's own descriptions and decisions".

**The reason both got out is one line.** The manifest was built from `OUT.iterdir()` — a listing of a
folder. Anything left in that folder became part of a published dataset, with a hash, silently.

### And the small one that led there

The caveat the whole dataset turns on — what a status is *not* — existed in three copies, and the three
had already drifted. The README and the Zenodo record said "not a legal characterisation of any
organisation, not a compliance score, and not a ranking". The data dictionary, which the README tells
the reader to read *first*, said only "Not a legal characterisation and not a score". The two words it
had lost, "compliance score" and "ranking", are the two a reader is most likely to need.

### Correction

`tools/export_permission_dataset.py`:

- **`NOT_A_SCORE` is one sentence in one place**, quoted into the dictionary, the README and the
  deposition record. It cannot drift again because there is nothing to drift from.
- **`PUBLISHED` declares exactly what the dataset is.** The manifest is built from that list. A file
  in the folder that is not on the list stops the build with a message naming it, rather than being
  published.
- **`zenodo.json` is now generated** — version, publication date, title count, description counts and
  the caveat all read from the same registry as the CSVs. The sentence in `notes` is true for the
  first time.
- **`CHANGES.md`**: every version says what it is, relative to the one before. A published dataset
  whose text changes while its version does not is a quiet edit, which is the thing this record exists
  to refuse. Version **1.1**.
- `DOI_TO_FINISH.md` moves out of `public/` to `research/`, with the credential location removed.

`research/test_permission_dataset.py` fails if the caveat is stated in any file's own words rather
than quoted; if `zenodo.json` is not rewritten by the build that claims to write it; if it lacks the
version or carries a count that is not the count of rows; if the manifest is anything other than the
declared list; if a stray file in the folder does not stop the build; or if the current version has no
entry in `CHANGES.md`.

### And one more, found by the same batch of tests

`tools/paper_numbers.py` — the tool that produces every figure in the paper — built two of its
tallies straight from a `Counter`, so a row whose field was absent became **a category called `null`**
in the paper's own numbers: sources by status, and every derived drop by state. `null` is not a
category. It does not tell a reader whether the field was empty, absent, or never part of the
vocabulary. It is now named `(none written)`, and a test walks every figure and fails on any category
that is not a name a person could act on.

**And the figures had no time on them at all.** Writing a test that ran `paper_numbers.py` twice and
demanded the same answer produced a failure that was not the test's fault: 96,500 rows the first time,
96,510 the second, forty seconds apart. Four of the ten figures — the provenance ledger, the rows on
disk, the history and the mind — count a record the observatory is still appending to. The tool
printed all ten with no timestamp, so the paper cites a row count that was true at an instant nobody
can name, in a record whose entire subject is that a number without its time is not a measurement.
`paper_numbers.py` now stamps every run with `taken_at` in UTC and declares which four figures are
counts of a living record; the test demands stability of the six that are not, and of the four demands
only that the disk has not gone backwards.

### Measured, not assumed

`sources.csv`, `refusals.csv` and `captures.csv` are **byte-identical between v1.0 and v1.1**, verified
by SHA-256 before and after the rebuild: `7b965a84…`, `c7fe1be9…`, `137fcc1e…`. No row, value, status,
reason or hash changed. What changed is what the dataset says about itself.

### What this cost

The dataset was published at 11:53 UTC and this was found at 12:15 UTC — twenty-two minutes, on the
public record, with a false provenance claim inside it. Nobody read it in that window as far as I can
tell, and that is luck, not process.

## C-052 — the ledger of corrections was wrong about when it was written, by up to six and a half hours

**Written at the commit that carries this entry. Nobody typed a time into this line, and that is the
correction.** Found by looking up the format of a heading and noticing that the entry above it was
stamped 15:40 UTC when the clock said 12:18.

### What was measured

Thirteen entries in `CORRECTIONS.md` carried a hand-typed line of the form `**2026-09-10, 15:40 UTC.**`
Against the commit that introduced each one:

| entry | stated | written | out by |
|---|---|---|---|
| C-033 | 06:50 | 00:22 | **+6h28** |
| C-037 | 01:45 | 02:20 | −35 min |
| C-039 | 09:00 | 09:02 | −2 min |
| C-040 | 09:30 | 09:19 | +11 min |
| C-042 | 10:00 | 09:58 | +2 min |
| C-043 | 12:40 | 10:13 | +2h26 |
| C-044 | 13:20 | 10:21 | +2h58 |
| C-045 | 12:41 | 10:44 | +1h56 |
| C-046 | 13:10 | 10:58 | +2h12 |
| C-047 | 13:50 | 11:21 | +2h28 |
| C-048 | 14:25 | 11:25 | +3h00 |
| C-049 | 14:55 | 11:36 | +3h19 |
| C-050 | 15:40 | 12:01 | **+3h38** |

Ten of the thirteen are wrong. **The offsets are not constant, so this is not a timezone** — a
timezone would put every entry out by the same amount. It is a person typing a plausible-looking time
and drifting further from the clock as the hours went on. C-045 is stamped *earlier* than C-044 while
having been written twenty-three minutes *later*, so the ledger's own order contradicts the record it
sits in.

The other thirty-eight entries carry no time at all.

This is the file whose subject is that this project is honest about what it knows and when. It holds
C-025, *"the page prints UTC and the reader's clock does not, and nobody told the reader"*. It is
published, and the site counts from it.

### Correction

**A correction's time is the commit that introduced it. It is not typed.** `tools/correction_times.py`
reads that from the repository in one pass and writes `research/08-provenance/CORRECTION_TIMES.json`:
every entry, the commit that introduced it, the true UTC time, the typed time where one exists, and
the difference between them.

**The ten wrong stamps stay exactly where they are.** Corrections are appended, never edited, and that
rule does not stop applying because the error is embarrassing. They are named in
`correction_times.KNOWN_WRONG`, and `research/test_correction_times.py` fails if one of them leaves
that list — which is what would happen if a stamp were quietly tidied or the history rewritten.

The test also fails if any entry from C-052 onward types a time at all; if the entries are not in the
order they were made; if a time anywhere does not name the clock it is on; or if more than one entry
lacks a commit. **An entry may lack a time, but only the newest one, and only until it is committed:**
a correction that has not entered the record has no time, and saying so is more accurate than giving
it one.

### What this does not fix

The pre-papers carry the same kind of line — *"Figures verified 2026-09-09 19:07 UTC"* — typed by the
same hand and never checked against anything. That number has not been audited and is not asserted to
be right. It goes on the open list.

## C-053 — the open item from C-052, measured: the papers' typed times were right

**Written at the commit that carries this entry.** C-052 said of the line in the pre-papers — *Figures
verified ... UTC* — that it was the same kind of hand-typed stamp as the ten wrong ones in this ledger,
that it had not been audited, and that it was not asserted to be right. It has now been audited. It
was right, and saying so plainly matters as much as reporting a failure would.

### What was measured

Twenty-three documents in `research/06-paper/` were scanned for a time typed into the text. Two carry
one:

| document | states | committed | difference |
|---|---|---|---|
| pre-paper v3 | 19:07 | 19:30 | 24 minutes **before** |
| pre-paper v4 | 08:49 | 08:59 | 10 minutes **before** |

Both sit shortly *before* the commit that introduced the document they are in, which is exactly what
checking the figures and then writing the line looks like. Neither is out by hours, neither is out of
order, and there is no drift between them. The failure mode found in the corrections ledger is not
present in the papers.

**What was still missing is not correctness but evidence.** Nothing anywhere recorded that
`paper_numbers.py` ever ran at 19:07. The claim was true and uncheckable, which is a weaker thing than
it looked.

### Correction

`tools/paper_numbers.py` now appends one line per run to `data/live/paper-numbers-runs.jsonl`: the
instant, and a SHA-256 of the figures that run produced. A stamp in a paper written from now on can be
matched to a run that actually happened.

`tools/paper_stamps.py` audits every typed time in every paper against the commit that introduced the
document, and writes the result to `research/06-paper/PAPER_STAMPS.json` with a verdict per stamp:
*impossible*, *implausible*, *consistent but unevidenced*, *evidenced*, or *unevidenced*.

`research/test_paper_stamps.py` enforces the invariant that needs no run log — **a stamp may never be
later than the commit that introduced the document**, because figures cannot be verified after the
paper reporting them entered the record — and requires a match to a recorded run for anything written
from here on. The two audited offsets are frozen, for the opposite reason the ledger's ten wrong ones
are: a right answer is as worth protecting from a quiet edit as a wrong one is from a quiet tidy-up.

One thing was deliberately built the awkward way: the receipt log takes an explicit path so the test
can prove receipts are written **without writing test rows into the evidence**, and a second test
fails if auditing the stamps appends anything to the real log. An append-only record that anything but
a real run may append to is not a record of runs.

### Honest note

I raised this as a suspicion at the end of C-052 and it did not survive contact with the measurement.
Flagging something as unaudited is not the same as finding it wrong, and the entry that flagged it was
written in a half-hour when two other things had just turned out to be wrong. The number was fine.

## C-054 — the map counted an instrument it did not draw, and 47 KB of drawing code had no test

**Written at the commit that carries this entry.** The C-050 sweep listed `make_layers.py` (28 KB) and
`make_maps.py` (19 KB) as the largest surfaces in the project that nothing tested. They draw the
scheme on the landing page and the three maps cited in the paper. Both now have tests, and writing
them found a defect on the first run.

### What the maps were doing

**The legend said 53 citizen sensors. The map drew 52.**

One Sensor.Community sensor sits north of the window the maps use. Its coordinate projects to twelve
pixels above the top edge of the frame, so the browser clipped it and nobody saw it go. The legend
counted it, because the legend counts the register; the ground did not show it, because the ground
only shows what fits. A reader counting dots and reading the legend gets two different numbers and no
way to find out which is right.

The same mark was drawn off-frame on the coverage map. On the last-24-hours map it was counted among
the instruments heard and not drawn either.

This is the failure this project is least entitled to make: **a number in a picture that the picture
does not support.** It is C-028's family — the drawing was 1108×831 and the city used the middle third
of it — and the reason it survived is that nobody reads a picture the way they read a table.

### Correction

An instrument outside the frame is **not dropped from the counts** — it exists, it is in the record,
and a map that quietly shrinks its own subject is worse than one that admits an edge. It is said out
loud instead:

- the legend now reads `Sensor.Community citizen sensor (53) - 1 outside this frame, not drawn`
- the coverage and last-24-hours captions state how many were counted and not drawn
- `MAPS.json` records `outside_frame` and `outside_frame_by_source`
- the coverage field still uses every instrument, including the one outside: a sensor just beyond the
  edge still covers ground inside it, and pretending otherwise would put a false hole in the field

### The tests

`research/test_make_maps.py` — every point drawn is an instrument with a coordinate the snapshot
publishes; every name beside a dot is that instrument's own; the legend's counts are the marks
actually on the ground; a hollow mark means nothing was received and is counted as such; **no mark is
drawn outside the frame, and anything outside is stated on the face of the map**; every map names the
ground it is drawn on and the refusal that removed the boundaries; the same files draw the same map
twice; an empty snapshot draws nothing rather than inventing a dot.

`research/test_make_layers.py` — the polled sources are split between live and periodic without being
double-counted or dropped; one clock per periodic source and one ring per live source; the record
count written under the slab is the registry's; the static-layer count in the label is the register's;
the five states and no sixth, checked against `STATES.json`; every label exists in both languages and
no label belongs to neither; the ground and the census are named where they are drawn; the drawing is
well-formed and identical from identical registers; and **nothing overhangs the law** — the editor's
rule of 9 September, checked as geometry against the polygons actually emitted.

### Two things the tests got wrong first, worth recording

The law test looked for plates with `class="top"` and found none, because a plate is `top plain` or
`top accent`; it reported "no stratum plate is in the drawing" about a drawing full of them. And the
test for the registry count searched the SVG for a phrase that is plainly on the page — the drawing
wraps a line at 66 characters into separate elements, so the phrase exists on screen and in no single
element. **A test that reads an artefact has to read it the way it is written, not the way it looks.**

## C-055 — the gate can be killed by the size of the record it guards

**Written at the commit that carries this entry.** Found by the publish gate refusing a correct
commit: six tests died with `MemoryError`, none of them because anything was wrong.

### What was measured

`data/live/rows` is **78.5 MB across 28 files**. Two of them carry almost all of it: 41.3 MB for the
citizen sensors and 31.2 MB for the SEPA stations. The machine had **592 MB of 8.3 GB free** when the
suite ran.

Five tests read those files with `read_text(...).splitlines()` or `read_bytes().splitlines()`, which
holds the whole file *and* a list of every line in it — several hundred megabytes for one 41 MB file,
repeated for each test. One of them, in the permission-dataset test, wanted **the first 400 lines**
and read all 41 MB to get them.

### Why this matters more than the day it happened

The gate refused, nothing was committed and nothing was published, which is the right direction to
fail in. But the reason it refused had nothing to do with whether the commit was correct.

**A gate that fails for reasons unrelated to correctness is a gate whose refusals stop meaning
something.** If it cries wolf often enough, the habit becomes to re-run it until it passes — and the
run that finally passes is the one that proves nothing. This one would have started doing that on its
own: the row files grow every ten minutes, so the only question was which month.

The record outgrowing the tools that read it is not a bug in any one line. It is what happens to an
instrument that keeps running.

### Correction

`tools/record.py` — one place that knows how to read a record larger than memory: `lines`,
`count_lines`, `objects` (with an optional limit that stops reading at the limit), `files` and
`all_objects`. Nothing in it holds a whole row file, and nothing holds a list of its lines.

Converted to stream: `test_source_clock.py`, `test_states.py`, `test_refusal_route.py`,
`test_paper_numbers.py`, `test_permission_dataset.py`, and `paper_numbers.mind()`.
`paper_numbers.rows_on_disk()` was already streaming and is left alone.

### What is not fixed

**Why the machine had 592 MB free is not a code question and is not answered here.** It is on the
open list, and it is worth answering: an instrument that shares a machine with whatever else is
running on it can be stopped by that other thing at any time, and today it was.

Nor is there yet a test that the suite runs within a memory bound. The suite is now much cheaper to
run, which is not the same as being bounded.

## C-056 — the guard decides whether the collection is lawful, and almost none of its reasoning was driven by anything

**Written at the commit that carries this entry.** The C-050 sweep counted fifteen checks in
`guard.py` and found three of them named in any test. `test_guard_verdict.py` covered how the verdict
is folded from the checks — STOP outranks UNKNOWN outranks WARN outranks OK — but not what any
individual check concludes from any particular world. The thing that decides, every quarter of an
hour, whether this record is still allowed to collect what it collects was reasoning unobserved.

### What is checked now

`research/test_guard_checks.py` builds a small BEOPS on disk — registry, collectors, ledger,
snapshot, receipt, static-layer register, published pages — points the guard at it, and asks each
check what it says. Twenty-four tests:

- **polling a named refusal** stops and names the sid; **a polled source with no ledger line** stops
  and names it; **all seven unsettled statuses** (`lead`, `primary_page`, `needs_decision`,
  `restricted`, `blocked`, `account_required`, `token_required`) stop collection, each one driven
  separately, because a status that quietly stops stopping is a source nobody verified being polled
  while the guard says ok
- **a refuser appearing as our source** stops, whether as a source, a sid, or the input of a derived
  row; **a refuser named in somebody else's headline** is permitted and counted, with the outlet and
  its link; **the same headline without the outlet that wrote it** stops
- **the publish receipt**: absent is unknown, passing is ok, one failing run warns, forty minutes of
  failing runs stops, a passing receipt three hours old warns that the publisher may be stopped, and
  a receipt written by PowerShell with a BOM is still read — C-047, kept fixed
- **the static layers**: a missing file stops, a lost licence line is unattributed, a page that shows
  a layer and does not carry its credit stops, a changed file warns rather than stops because a
  change is not a fault, and a review date in the past asks somebody to look

### The failure all of it is built against

Not a check saying STOP when it should say OK. **A check saying OK when it cannot see.** Every check
here is also asked what it says when its inputs are missing, and the answer has to be UNKNOWN:
unreadable registers, no snapshot, no receipt, no static-layer register, and — the sharpest one — a
missing `REFUSER_NAMES.json`, where having no list of names to watch for means nothing is found,
which is not the same as nothing being there.

The one with teeth is the ledger. If the ledger cannot be read, the check that asks "is any polled
source missing its permission evidence" must not run at all: no ledger read means no sid missing
means everything fine. The test asserts that the evidence verdict is **absent** in that case and an
UNKNOWN stands in its place.

### Honest note: the meta-test passed on the first run, and would have passed on nothing

The last test in the file collects every check name the guard can emit and fails if one of them is
undriven. It passed immediately — and it would have passed just as happily if the regex reading
`guard.py` had matched nothing at all, because an empty set is a subset of anything. **A check that
finds no problem because it looked at nothing is the exact defect the other twenty-three tests are
about**, and I had written one into the file that names it. It now fails if it finds fewer than
twelve check names, and fails again if this file drives a check the guard no longer emits.

### What this did not find

Nothing. Every check behaved correctly on the first run against every world it was given. The guard
was right; it simply was not verified, and those are different things — which is the same result as
C-053 and worth saying as plainly.

## C-057 — the vocabulary was closed in the declaration and open in the record, and the test that enforces it was reading two files out of eight

**Written at the commit that carries this entry.** Found while collecting the figures for pre-paper
v5: the mind's tally of states included a category called `failed: HTTPError`, which is not a state.

### What was measured

`research/STATES.json` declares fourteen values across two vocabularies, and
`research/test_states.py` is supposed to fail if a row carries one that is not declared. Scanning
every derived file:

| file | states | seen by the test |
|---|---|---|
| the mind's month | rejected 139, thought 109, organelle 253, retracted 1 | yes |
| the claims register | 26 rows with no state at all | yes |
| the connector's notebook | thought 46, rejected 38, claim_settled 19, retracted 1 | **no** |
| the observer's notebook | thought 43, rejected 39, claim_settled 5 | **no** |
| the sceptic's notebook | rejected 62, thought 20, claim_settled 1 | **no** |
| voice benchmark, 10:02 | voiced 1, refused 1, **failed 1** | **no** |
| voice benchmark, 10:19 | **failed 3** | **no** |
| the news month | estimated 1814 | yes |

**Two files of eight were scanned.** The six it never opened held 278 of the 806 derived rows — and
both files carrying an undeclared value were among them.

The cause is one character of glob. The test listed `*.jsonl` at one directory level; the record
nests, one subdirectory per entity notebook and one per benchmark run. **The declaration the test
enforces said `derived/*/**.jsonl` all along** — the file being enforced described the layout
correctly and the enforcement did not read it.

Four values were in the record and not in the declaration:

- **`failed`** — written by the voice benchmark for the event `organ_failed` already names. Four rows.
- **`derived`**, **`nothing_to_do`**, **`paused`** — written on organ tick receipts rather than on
  rows. `derived` reaches the published snapshot, where it was passing the test **because the test
  allowed it by name**: `allowed = epistemic | pipeline | {"derived"}`.

That last one is the worse of the two shapes. An undeclared value slipping past a blind scan is an
accident. An undeclared value written into the test as an exception is a decision — and a decision
recorded where nobody looking for the vocabulary would ever find it.

### Correction

All four are now declared in `research/STATES.json` (schema `v2`), each with a sentence a stranger
could act on. `failed` is declared rather than corrected, and the declaration says why: **a row is
never edited, so a value the record contains is a value the vocabulary has to contain.** New code
writes `organ_failed`.

The hard-coded `{"derived"}` allowance is gone from the test: *an exception in a test is a declaration
nobody can find*, and `how_to_add_a_state` now says so.

`test_states.py` walks the tree instead of one level, and a new test fails if the scan ever counts
fewer files than the record holds — because every assertion in that file is otherwise being made
about a fraction of the record while reporting on all of it.

### What is not fixed

**The 26 rows in the claims register carry no state at all**, and the test skips a null state rather
than judging it. Whether a settled claim ought to carry one is a real question and not a typo; it
goes on the open list rather than being decided in the hour it was noticed.

And the field-name collision named in C-050 is now three-deep: the voice benchmark writes a
rendering's outcome under `state` too. Still not renamed, still named.

## C-058 — nineteen corrections in eight hours, and what the count actually measures

**Written at the commit that carries this entry.** Not a defect: a reading of the ledger itself,
recorded here because pre-paper v5 makes a claim about this record's own correction rate and that
claim needs to be in the record before it is in a paper.

### What was counted

Between pre-paper v4 and pre-paper v5 — eight hours — nineteen entries were added: C-039 to C-057.
Read together rather than one at a time, they are three kinds, and the proportions are the finding:

| kind | entries | share |
|---|---|---|
| a check that reported success while reading less than it was believed to read | C-041, C-043, C-046, C-049, C-050, C-051, C-054, C-056, C-057 | **9 of 19** |
| the record making a false statement about itself | C-051 (a hand-written file declaring itself machine-generated), C-052 (ten timestamps wrong by up to 6h28) | 2 of 19 |
| everything else — arithmetic, ordering, encoding, memory, and one audit that cleared what it was sent to find | C-039, C-040, C-042, C-044, C-045, C-047, C-048, C-053, C-055 | 9 of 19 |

C-051 is in two rows because it is both.

### What the number means, and what it does not

**The rate of corrections measures how hard anybody looked, not how much was wrong.** Nineteen in
eight hours is not a project falling apart and it is not unusual diligence. It is what one day of
reading outputs and asking what they counted produces on a record of this size. Every one of the nine
blind checks had been passing for days or weeks; none was found by a monitor, an alert, or a failing
test.

A record that publishes its correction count therefore has to publish that sentence beside it, in the
same way the acceptance rate is published beside the reasons for the refusals. A reader who takes
either number without the sentence next to it will draw the opposite conclusion, and in both
directions: a high rate reads as chaos, a low rate reads as quality, and neither reading is supported.

### Why this is a ledger entry rather than a paragraph in the paper

Because the paper cites it. §4.7 of pre-paper v5 names the blind-check family and rests on the count
above; §9 states the rate-measures-attention rule as the thing v5 must not be allowed to imply. Both
sentences are claims about this record, and a claim about this record belongs in this record first,
where it can be checked against the entries rather than against a document that summarises them.

## C-059 — the same rule fixed twice, in one file each time, and a PDF tool that had never run on this machine

**Written at the commit that carries this entry.** Found by the publish gate refusing pre-paper v5.

### The rule that existed in a file instead of in a function

Pre-paper v5's §2.6 quotes the format it abolishes — a hand-typed verification stamp — as an example
of what was wrong with the ledger. `tools/paper_stamps.py` read that quotation as **v5 stating its own
verification time**, computed it as 74 minutes *after* the commit that introduced the document, and
called it impossible. Which it would have been.

The gate refused the publish. Nothing untrue reached the site, and the commit stands with the document
in it.

**The uncomfortable part is that this was already fixed.** Four hours earlier, `correction_times.py`
had exactly this defect — C-052's own entry quotes the stamp format, and the rule that abolishes typed
stamps read the quotation as a typed stamp and refused the entry that introduced it. The fix there was
one line: strip inline code spans before looking. **It was written into that file.** `paper_stamps.py`
was written afterwards, by the same hand, on the same afternoon, without it — and with a document that
quotes in italics and quotation marks rather than in backticks, so even a copied line would not have
been enough.

*A rule that exists in one file is a rule the next tool will not have.*

`tools/prose.py` is that rule, once: `claims(line)` returns what a line asserts in its own voice, with
code spans and quoted runs blanked — blanked rather than deleted, so a caller reporting a column is
still right about where it looked. Both tools import it. `research/test_prose.py` asserts that neither
tool has grown its own copy again, by reading their source for the pattern.

### The tool that had never worked here

`tools/md2pdf.py` renders these working documents to PDF. It named exactly one font directory — the
Debian one — and this project runs on Windows. **It could never have produced a PDF on the machine
that holds the record**, and nobody found out until a document was handed to it, four pre-paper
versions after it was written. It was on the C-050 list of tools nothing tests.

The font is not cosmetic. Serbian is written with č, ć, ž, š and đ, and a font without those letters
draws boxes — reportlab substitutes silently and says nothing.

So the tool now searches an explicit override, four Unix locations, matplotlib's bundled copy, any
font directory inside the local runtimes, and both Windows font directories; and it decides what to
use by three rules in this order:

1. **A font is never trusted because of its name.** Its character map is read and it must actually
   contain the ten letters. A test proves a Python file and a symbol font both fail this.
2. **Any family that passes may be used**, not only DejaVu.
3. **Among those, the family that can draw the most of the seven faces wins.** The first version of
   this fix preferred DejaVu unconditionally and produced a document **with no bold at all**, because
   the only DejaVu on this machine is a single regular face bundled inside a PDF utility — in a set of
   documents where the load-bearing sentence of every section is bold.

What it chose is printed on every run: *Calibri/Consolas/Times (7 of 7 faces)*, with a note saying
DejaVu was not complete here. A converter that swaps a font without saying so changes a document
quietly.

`research/test_md2pdf.py` covers all of it, including that the PDF written is a PDF and large enough
to hold the document.

### Honest note

Both halves of this entry are the same mistake at different scales. A fix that lives in one file does
not reach the next file; a search that names one directory does not reach the next machine. **Neither
was found by a test, and both were found by the gate refusing something correct** — which is the third
time today the gate has been the thing that noticed.

## C-060 — the converter promised to print what it could not understand, and crashed instead

**Written at the commit that carries this entry.** Found immediately after C-059 fixed the font
problem, because fixing the first fault let the tool run far enough to hit the second.

### What it says about itself, and what it did

`tools/md2pdf.py` opens with this sentence: *"Anything it does not understand is printed as plain text
rather than silently dropped, because a converter that quietly loses a sentence is worse than one that
prints it badly."*

It does not. Handed pre-paper v5, it raised and produced no file at all.

The construct that did it is **bold whose last words are italic** — `**Author (2016), *Title***` —
which is how a book title inside a bold citation is written, and which appears in §4.2 of every
pre-paper since v1. The bold rule takes two of the three trailing stars, the italic rule then reaches
across the closing tag, and the result is `<b>… <i>…</b></i>`. reportlab's paragraph parser refuses
overlapping tags, correctly, and the whole conversion dies on one paragraph.

**Three of this project's own patterns meet here.** A file stating something about itself that is not
true — the same defect as C-051's deposition record, in a docstring rather than in metadata. A promise
that had never been exercised, because until C-059 the tool could not run on this machine at all. And
a failure that takes the whole document rather than the paragraph it belongs to.

### Correction

The construct is now handled properly rather than survived: two rules render bold-with-trailing-italic
and italic-with-trailing-bold as the nesting they mean. Every paragraph of every pre-paper now renders
with its emphasis intact, which a test asserts by running the whole corpus through the converter and
failing if a single paragraph needs a fallback.

And the promise is kept for whatever comes next. After substitution the tags are checked for proper
nesting with a small stack parser; if they do not nest, the paragraph is rendered again without
italics; if that still does not nest, it is printed as plain escaped text. **Emphasis can be lost. A
word cannot.** The run prints how many paragraphs were degraded and the first words of each, because a
converter that quietly drops the emphasis of a sentence has changed the document.

### Honest note

C-059 and C-060 are the same tool, found four minutes apart, and the second was only reachable because
the first was fixed. **A tool that cannot start hides every fault after the first one**, and this one
could not start on this machine since the day it was written. There is no way to know how many more
such faults are behind the tools on the C-050 list that still have no test — `fetch_static.py`,
`build_provenance_index.py`, `migrate_structure.py`, `capture_backlog.py`, `compress_large_evidence.py`
— except by running them.

## C-061 — the tool that compresses stored evidence deleted the original before reading the copy back

**Written at the commit that carries this entry.** Found by reading the last of the untested tools on
the C-050 list, before any test was written for it.

### What it did

Evidence is the one thing this project cannot replace. A capture is the bytes a publisher actually
served on a day that will not come again; if it is lost, the permission it evidences is gone with it.

`tools/compress_large_evidence.py` gzips captures above a size threshold. In order:

```
write path.gz
os.remove(path)            <- the original, gone
update the manifest
```

**Nothing read the archive back.** A gzip written to a full disk, interrupted, or truncated would
have left the only copy of a captured page destroyed and a manifest pointing at a file that no longer
exists. The window is small and the loss is total, and the whole point of the surrounding design is
that this class of loss cannot happen.

Two more, in the same fifty lines:

- **Manifests were rewritten in directories where nothing changed.** The counter was global, so one
  compression anywhere caused every directory holding a manifest to have that manifest re-serialised
  — a modification to an immutable record, for no reason and with no record of why.
- **It was top-level code with no function**, so it did its work on import. It could not be imported,
  tested, or asked what it would do without doing it. That is why it had no test, and the reason is
  worth stating: **an unstructured script is not merely untested, it is untestable, and the two are
  usually the same file.**

### Correction

`compress_file()` hashes the original, writes the archive, **decompresses the archive and hashes what
comes out**, and removes the original only if the two match. If they do not, it raises, keeps both
copies, and the run reports the file as failed. The manifest keeps the original's sha256 and byte
length — that is what was served and what a reader verifies against — and gains the compressed size
and a note saying how to check it. Change is tracked per directory. There is a `--dry-run`. It is a
module with functions and a `main()`.

`research/test_compress_evidence.py`, 8 tests, the first of which is the one that matters: **a failed
round trip must leave the original on disk.** Also: the manifest's original hash and length are
unchanged; a manifest in a quiet directory is byte-identical afterwards; a second run does nothing; a
dry run changes nothing; and importing the module compresses nothing.

### And the index the paper's figures come from

`tools/build_provenance_index.py` renders the provenance index, and `tools/paper_numbers.py` reads the
figures back out of that Markdown **with regular expressions** — so the chain that produces "313
captures, 169 passed, 11 refused, 26 undocumented" in a paper runs ledger → generator → prose → regex
→ figure, and nothing tested either end.

`research/test_provenance_index.py`, 15 tests, drives the generator on a constructed ledger and then
reads its output back with the figure tool: the four verdicts partition the sources with evidence; an
unfinished capture is *incomplete* and never *passed*; a refusal outranks a note that says otherwise;
the newest capture decides and the older ones are still counted; a source with no capture is listed
rather than hidden; C-010 is kept, so `noindex` and `index, follow` do not refuse while `noai`,
`TDM-Reservation: 1` and `Content-Usage: ai=n` do; and `ai-train=no` is honoured without stopping
reading, because this record reads and does not train.

The last of those tests is the one with teeth: **every figure the paper prints must equal the rows the
index holds**, checked by running both programs over the same constructed world. If the header
sentence is ever reworded so that a regular expression stops matching, the paper prints `None` and the
suite fails, rather than the paper printing a number that came from a different sentence.

Writing it found one more defect: the generator read `entry['name']` directly, so **a single ledger
line written without that key raised and the whole index was not generated** — the file the paper's
permission figures come from, taken down by one malformed line. The name now falls back to the
registry and then to a visible "(name not recorded in the capture)". A record that cannot be read is
worse than one that says a field is missing.

### What is left on that list

`fetch_static.py`, `capture_backlog.py` and `migrate_structure.py` still have no test. `tls_test.py`
is a diagnostic script rather than a tool and is better described as one than tested. The three that
remain all touch the network or move files, so testing them means separating what they decide from
what they do — which is the same shape of work the compressor needed, and the same reason they were
skipped.

## C-062 — the tool that builds the population layer could not start, and had not been able to for days

**Written at the commit that carries this entry.** Found by writing tests for the last three tools on
the C-050 list, which is now cleared.

### The one that matters

`tools/fetch_static.py` has two entry points and both call `layer("kontur-population")` on their first
line. That function reads the static-layer register and returns the entry whose `id` matches.

**The register has no `id`.** It was rewritten during C-049 — the correction that gave the static
layers a rule at all — and the rewrite gave each layer a `file`, a `sid`, a `what`, a `built_by`, a
`sha256`, a `review_due` and eight other keys. Not an `id`. So every call raised `KeyError: 'id'`, and
**the tool that fetches and derives the population layer could not run at all** from the moment its own
register was improved.

Nobody found out, and the reason is worth more than the bug: **the layer it had built earlier was
still on disk, still correct, still being used by the maps, the mind and the guard.** A builder that
cannot run and an output that looks right are indistinguishable until somebody rebuilds. This is
C-060's lesson again — a tool that cannot start hides everything behind it — with the twist that here
there was nothing visibly wrong to notice.

It is also the fourth time today that **a register was improved and something that reads it was not
told**: C-049 changed this one, C-057 found a vocabulary the enforcing test could not see, C-061 found
an index that fell over on a line missing a key, and this.

**Correction.** The register declares an `id` for each layer, because a thing that is looked up by name
should have the name written down rather than inferred. And `layer()` accepts the id, the sid, the file
path or the file's stem, and when it finds nothing it raises **naming what it looked for and what the
register actually holds**, instead of a `KeyError` on a missing dictionary key three frames down. A
test asserts that every name this tool asks for is a name the register answers to — read out of the
tool's own source, so it cannot drift.

### Missing is not zero, in the layer that says how many people a reading is about

`people_near()` is how a measurement becomes a statement about a city: *"about nine thousand people
live within a kilometre of this station"*, which the mind is allowed to say. With no population layer
on the machine it correctly returned `None`. **With a layer present but empty it returned 0** — and
"nobody lives within a kilometre of this station" is false, is written in the same words as the true
version, and would have been said with the same confidence. It now returns `None` in both cases.

Two other properties are now written down rather than left to be discovered: it counts a hexagon **by
its centroid**, so at H3 resolution 8 the quantisation is about 460 m; and its `ctx` parameter is
applied with `or`, so a caller who passes an empty dict silently gets the file on disk instead of
their own empty context.

### The tool that decides who gets approached

`tools/capture_backlog.py` runs the permission capture against every source that has none. The one
decision in it that matters is **who gets asked**, and it was written inside the loop that talks to
the network, so it could not be checked without asking them. It is now a function of the registry and
the ledger, and the project's oldest invariant — *a named refusal is never approached again* — is a
test run against the real registry rather than a reading of the code.

One property found while testing is written down rather than fixed: **any ledger line at all takes a
source off that queue permanently, including a line recording a capture that failed.** So the
"incomplete" queue never drains by running the backlog again. Draining it is a different tool's job,
and until one exists this is a known hole rather than an unnoticed one.

### And a migration that has already run

`tools/migrate_structure.py` moved the research documents into numbered folders in early September and
rewrote every local link. It is the kind of script that is dangerous because it is finished: still in
the repository, still able to move files, and with nothing recording that it has nothing left to do.
Its path arithmetic is now tested — including that a directory move does not drag along a directory
whose name merely starts the same way — and **a test asserts that running it again would move
nothing**, which is the only safe resting state for a spent migration.

### The list is clear

Every tool the C-050 sweep found untested now has a test: the provenance index, the evidence
compressor, the permission dataset, the two drawing tools, the figure tool, the PDF converter, the
static-layer fetcher, the capture backlog and the migration. `tls_test.py` remains without one, and
deliberately: it is a diagnostic script that opens four sockets and prints what happened, and the
honest thing is to describe it as a diagnostic rather than to wrap it in assertions.

## C-063 — the shape of the record was never written down, and three parts of it were not written down either

**Written at the commit that carries this entry.** Not a defect found and patched: an attempt to fix
the *class* of defect that produced nine of the nineteen corrections between pre-paper v4 and v5.

### What was planned, and why the plan was wrong

The intended fix was a lint: forbid `glob("*.jsonl")` anywhere in the project, since C-057 was caused
by a test listing one directory level while the record nests, and force everything through the
walking helper.

**Simulating it against the real files killed it.** There are 51 non-recursive glob call sites and 8
recursive ones. Measured against the disk, almost every one of the 51 is **correct**: `data/live/rows`
holds every file at exactly one level below its source directory, so a level is the whole tree. A ban
would have produced fifty forced exceptions with no reason behind them, which is the precise
anti-pattern C-057 was written against — *an exception in a test is a declaration nobody can find*.

The real defect is not the glob. It is that **nobody could tell, from anything written down, which
trees are flat and which nest.** Both readings were guesses; most guesses happened to be right.

### The correction

`research/RECORD_SHAPE.json` declares, for every directory the record writes to: whether it nests, how
deep, what the nested parts are, who writes it, who reads it, and therefore which enumeration is
correct. A one-level scan becomes a **declared choice against a stated shape** instead of an
assumption. `research/test_record_shape.py` checks the declaration against the disk on every run, so
the day the record starts nesting where it did not, the suite says so — rather than a test getting
quietly narrower for months.

### What the declaration found, on its first three runs

The test that asks *"what on disk does no declared tree cover?"* answered three times, and each answer
was a part of the record nobody had written down:

| found | what it is |
|---|---|
| **`data/live/raw`** | **778 gzipped captures**, 4.0 MB, the bytes each collector actually received — and **the only part of the record that is deleted rather than kept**, under retention rule R2. `apply_retention.py` is the one reader that must never miss a directory here. |
| **`data/live/receipts`** | **2,738 receipts**, one per poll, whether or not anything came back. This is the tree the whole *missing is not zero* rule rests on: it is what makes "answered nothing" and "was never asked" two different objects on disk rather than one silence. The watchman's entire design depends on it. |
| **`data/live/guard.log`** | the guard's report in the words a person reads, beside its machine-readable ledger. |

Two and a half thousand files carrying the project's most load-bearing invariant, and a tree under a
legal retention obligation, both undeclared. Neither was broken. Both were **unaccounted for**, which
is the state every one of this week's nine blind checks began in.

### Four vocabularies, not two

C-050 named two vocabularies sharing the field name `state` and called the collision a known defect.
Counted properly across the whole record, there are **four**:

| under the key `state` | values | where |
|---|---|---|
| epistemic | observed / untimed / estimated / forecast / unavailable | what is known of a measurement |
| pipeline | thought / rejected / organelle / claim_settled / … | what happened to a derived row |
| voice benchmark | voiced / refused / **failed** | one Serbian rendering in a benchmark run |
| live receipt | captured / **failed** | whether a poll completed — 2,729 and 9 |

**`failed` means two different things in two of them.** Anything that counts states across the record
without knowing which tree it is standing in will add them together. Still not renamed, for the reason
C-050 gave — but the count going from two to four is itself the argument, and it is now on the record
rather than in memory.

### Four beliefs turned into checks

Things this project has been running on without ever asserting:

- **the entity notebooks duplicate the month file** for the states that get counted — so a one-level
  reader of the mind loses nothing about acceptance. Measured: 121 accepted and 147 refused either
  way, a rate of 0.451 identical to three places. Now a test, so the day it stops being true, every
  acceptance figure computed from the month file alone becomes suspect on that day.
- **the settlements register is complete**: 29 settlements recorded, 29 told to the entities.
- **a settled claim carries an `outcome` and no `state`** — which answers the question C-057 left
  open. It is not an omission: a settlement is not a derived row passing through an organ, it is an
  entry in a register with a closed vocabulary of its own (true 15, unverifiable 11, false 3).
- **a receipt for a source that answered nothing still exists and still says when it finished.** The
  rule is now tested at its source rather than downstream of it.

### The honest part

The first version of this test walked every file under every tree to measure depth: 41 seconds, on a
suite the publish gate runs every ten minutes, growing with the record. **That is exactly the defect
C-055 recorded — a gate killed by the size of the record it guards — re-created inside the test
written to catch that family, in the same session.** It walks directories now, which bound file depth
and are two orders of magnitude fewer: 1.7 seconds. And there is a test that fails if it ever goes
back to walking files.

## C-064 — the test written to stop the gate being killed by the record became the most expensive thing in the suite

**Written at the commit that carries this entry.** Found by measuring the suite immediately after
adding to it, which is not a habit this project had until today.

### What was measured

The suite had grown from 224 tests taking 12 seconds this morning to 473 taking 52. The publish gate
runs it on every publish, and a publish happens every ten minutes, so the question is not academic:
**a suite that grows past its own publish interval means publishes queue behind each other for ever.**

First measurement, per test: 26.7 seconds of 52. The other half was invisible, because per-test timing
does not see `setUpClass` — **the instrument was reading a narrower slice than the thing it measured**,
which is this week's whole subject appearing inside my own tooling. Measured again per module, in
separate processes, the picture was plain:

| module | seconds | tests |
|---|---|---|
| **test_record_shape** | **11.62** | 16 |
| **test_paper_numbers** | **6.98** | 13 |
| test_md2pdf | 3.41 | 13 |
| test_paper_stamps | 2.41 | 6 |
| test_states | 2.10 | 7 |

The two most expensive modules in the project were **the file written an hour earlier to catch
C-055 — a gate killed by the size of the record it guards — and the file that had already been fixed
once for reading the record wastefully.**

### What they were doing

`test_record_shape.py` walked all five declared trees **four separate times**: once in each of three
tests, and a fourth time in the test that measures how long walking takes. It also read forty receipts
from each of eight source directories, for invariants that are about the *shape* of a receipt and not
about how many exist.

`test_paper_numbers.py` computed all ten figures in `setUpClass`, **all ten again** to check that two
runs agree, and **all ten a third time** to check the timestamp — three full passes over 100,000 rows,
the corrections file and the provenance index, in order to check six numbers that do not read any of
them.

### Correction

The shape is walked once and shared. The timing test measures that one walk rather than performing
another. Three receipts per source instead of forty, plus the oldest, which exercises every invariant
the forty did. The determinism check recomputes only the figures it is about — the six that do not
read the growing record — and the timestamp check reuses what `setUpClass` already computed.

**45.8 seconds to 24.1 seconds across the whole suite, a 47 % cut**, and neither of those two modules
is in the slowest nine any more. Nothing was removed: 473 tests before, 473 after.

### The rule this leaves behind

A test earns its place by what it can catch, and pays for it in the time of every publish that runs
it. Neither number was ever looked at until today. **Measure the suite when you add to it** — and
measure it in a way that can see setup, because the obvious instrument cannot.

## C-065 — a publisher that has stopped is noticed; one that is stuck was not

**Written at the commit that carries this entry.** Found by a publish being refused: *"another publish
holds the lock (taken 13.6 min ago)"*.

### What happened, and what nothing said

The publish lock exists because two publishes must not rebuild and push the export tree at once, and
it is taken over after a quarter of an hour so that a dead publisher cannot freeze the site for ever.
Both of those worked. The commit published normally a few minutes later.

**What nothing did was mention it.** A publish had held the lock for more than thirteen minutes —
longer than the ten minutes between publishes — so publishes were queueing behind it, and the queue
was invisible. The guard has a check for a publisher that has *stopped*: it warns when the last
receipt is over an hour old. It had nothing at all to say about a publisher that is *stuck*, because
the receipt from the previous, successful publish was only twenty minutes old and looked fine.

Those are different faults with different shapes. A stopped publisher leaves an ageing receipt. A
stuck one leaves a fresh receipt and a held lock, and the sentence *"the site publishes every ten
minutes"* quietly stops being true while every check says ok.

### Correction

`publish_gate()` reads the lock. If it is held for longer than the interval between publishes, the
guard says so, with the age and the word *queueing*; past the takeover it adds that the next publish
will step over it. It is a **WARN and never a STOP** — nothing here is unlawful, the takeover
self-heals, and a check that stops the record over a slow publish would be worse than the fault.

A lock a minute old is a publish doing its job and is not reported. A check that speaks every quarter
of an hour is a check nobody reads.

Four tests in `research/test_guard_checks.py`: a lock held fourteen minutes warns and says how long; a
lock past the takeover says the next publish will step over it; a fresh lock is silent; no lock is
silent.

### What is still not known

**Why that publish took thirteen minutes is not answered here.** Its output was piped through a filter
that buffers, so the run said nothing at all until it ended, and by then the lock had been released.
The next time it happens the guard will say so within fifteen minutes — which is the difference
between a fault that can be investigated and one that can only be inferred afterwards from a refusal
message.

## C-066 — a check I wrote would have stopped the city's record because a language model had not marked its own homework

**Written at the commit that carries this entry.** Found by looking, on purpose, for anything with a
clock on it — not by the fault firing. It had not fired yet. It was due to fire at
**2026-09-10T21:25:54Z**, about four hours after it was written.

### What happened

An hour earlier I added `test_no_prediction_is_quietly_forgotten` to `research/test_record_shape.py`.
Its subject is real and worth keeping: the mind writes predictions into a claims register, each with a
`due` time, and a register that keeps only the predictions that came true is not a register of
predictions. So the test failed if any claim was more than three hours past due with no outcome
written.

**The subject was right and the consequence was wrong.** The suite is the publish gate — nothing is
copied, committed or pushed until it passes — so a failing test does not merely report a fault, it
stops the record of the city's air from being published. That test therefore said: *if the language
layer forgets to score its own claim, the air measurements stop going out.* Those are two different
organs. One of them has nothing to do with the other.

### What was actually true at the time

At **2026-09-10T17:41:38Z** the register held **31 claims**, two of them open:

```
OPEN  entity=observer   due=2026-09-10T18:43:54Z   the suite starts failing at 21:43:54Z
OPEN  entity=connector  due=2026-09-10T18:25:54Z   the suite starts failing at 21:25:54Z
```

And the scorer's own record, over the 29 claims it has settled:

```
gap between due and settled_at:  n=29 | min 0.1 min | median 14.5 | max 24.0
over the 3 h grace: 0
```

So the tripwire had never been crossed, and on this evidence was unlikely to be crossed tonight. That
is not a defence. **A consequence that is wrong is wrong before it fires**, and the only reason it had
not yet done damage is that the thing it watches happens to have been reliable for 29 samples. Both
claims were in fact scored within two minutes of that reading: the guard at 17:43:38Z reported *"31
claims on file, every one past its due time scored"*.

### Correction

The check moved out of the suite and into the guard, as `predictions()` in `tools/guard.py`, with
`CLAIM_GRACE_H = 3.0`. It reports `WARN` when a claim is more than three hours past due and unscored,
naming the entity and how late it is; `OK` with the count otherwise; `UNKNOWN` if the register cannot
be read; and it is **never `STOP`** — the guard's own docstring now says why, so that the next person
tempted to promote it has to read the reason first.

Five tests in `research/test_guard_checks.py` (`Predictions`): a claim four hours past due warns and
names it; a claim one hour past due is silent; a scored late claim is silent; an unreadable register
is `UNKNOWN`, not `OK`; and no input produces `STOP`. The test in `test_record_shape.py` that used to
fail the suite now asserts the opposite property — that this check exists in the guard and cannot
return `STOP`.

### The general shape

This is the second time in one day that a check has been written with the wrong blast radius, and it
is worth naming as its own family, next to the blind check:

> **The right question wired to the wrong consequence.** Every check answers a question and then
> decides what happens when the answer is bad. Those are two separate decisions and the second one is
> the one that gets made carelessly, because it is invisible until the day the answer is bad. The test
> for it: *whose work stops when this fires, and did they cause it?* If the answer is no, it is a
> warning, not a stop.

### Honest verdict

Nothing false was ever published because of this, and no publish was ever blocked by it — the fault
was found and removed roughly four hours before its first possible firing. What it cost is what every
near miss costs: it says the check I write is not automatically safer than the code it checks, and
that a stop condition deserves the same scrutiny as the measurement it guards. I do not have a rule
that would have caught this at the moment of writing. The rule above is written now, after the fact,
which is exactly the sequence this file exists to record.

## C-067 — three corrections were in the ledger and not in the list the public reads

**Written at the commit that carries this entry.** Found while checking a number the build prints
about itself: the publish said *"60 corrections"*, and the ledger's numbering had just reached C-066.

### What happened

The page says of its list of failures: *"That list is never deleted."* That promise is about removal,
and it was kept — nothing has ever been removed. What was quietly not true is the weaker thing the
sentence lets a reader assume: that everything written into the ledger arrives in the list at all.

`corrections()` in the site builder matched headings with this pattern:

```
^## (C-\d+) — (.+?)$
```

One id, then an em dash. Three corrections do not have a heading of that shape:

```
## C-033, C-034, C-035 — the mind was being refused for the wrong reasons
```

The pattern did not match it, so it produced no row, and **C-033, C-034 and C-035 were absent from
the public list from the day they were written.** No error, no warning, no shorter output that anyone
would notice — a list of sixty looks exactly like a list of sixty-three.

### What was actually true

Counted three ways, before the fix: 62 headings in the ledger, 66 numbers used, 60 rows published.
Three different numbers for the same thing, and nothing in the system compared them.

After the fix: **61 rows, 63 numbers published.** The only numbers now absent are C-026, C-027 and
C-028, and those are not a parsing failure — C-044 records that they were written down in the code
they fixed and never carried into the ledger at all. A declared hole is a different thing from a
silent one.

### Correction

The heading pattern now accepts a comma-separated list of ids, and each entry carries `ids` alongside
the id as written, so a heading that covers three corrections publishes as one row that all three
numbers can be found in — which is how the ledger wrote it and how it should read.

The fix that matters more is `research/test_corrections_published.py`, six tests, and one of them is
the check that would have caught this on the day it happened:

> for every number from C-001 to the highest one published, that number is either in the public list
> or named in a short declared list of numbers that were never written — and each excused number must
> appear in the ledger's own text, so this file cannot invent an exception.

The others: the parser produced something at all; no number published twice; a combined heading
publishes all of its numbers; every row carries a title.

### The shape

This is the blind check again, turned around. §4.7 of the pre-paper names a verifier that reports
success while reading less than it was believed to read. This is a *producer* that reports success
while writing less than it was believed to write, and the reader cannot tell, because a list that
holds everything and a list that quietly holds less are both just a list. The remedy is the same in
both directions: **something outside the parser has to know how many there should be.**

A heading written with a plain hyphen instead of an em dash would still vanish. That is now a loud
failure rather than a silent one, which is the only part of it worth having.

### Honest verdict

Three of this project's own recorded failures were missing from the page whose entire purpose is to
show its failures, for as long as they have existed, and it was found by noticing that a build log
number disagreed with a ledger number — not by any check. The system had no idea. It counted its
corrections in three incompatible ways and never once compared them, which is precisely the fault
this project accuses other people's dashboards of.

## C-068, C-069 — repairs must reconcile every durable consumer

### C-068 — the gauge parser was fixed, but its old rows remained current

**Written with the repair and the regression that carry this entry.** Found during the second
hygiene pass, by comparing the public S52 projection with the raw RHMZ capture.

### What happened

The live RHMZ table contains an extra empty separator that the compact archived fixture does not.
An older parser therefore shifted water level, daily change, discharge and temperature by one
column. The parser was later corrected, but the immutable rows produced by the older parser were
left without overlays. The next collection wrote corrected revisions beside them.

That exposed a second fault: the public snapshot, history and baseline builders counted every
physical revision as another observation. One real reading could therefore appear twice and could
inflate a future baseline even though both rows carried the same logical deduplication key.

### Correction

Sixteen correction overlays were appended from two retained, hash-verified raw captures. No source
row or raw byte was changed. The public projection now keeps the latest received revision for each
logical event and states its revision count. History and baseline calculations replace the value
for that event instead of increasing `n`.

The recovery suite now checks the real repository and fails if any RHMZ row that can be replayed
still lacks its correction overlay. Unit regressions separately prove that a revised logical event
is exported and counted once.

### Honest verdict

The repair closes every replayable S52 mismatch currently on disk: 16 repaired, 0 pending and 0
unresolved gauge rows. S52 still has only four distinct phenomenon days, approximate station
coordinates and no published result time; it therefore remains outside the qualified 30-day
baseline. Three older non-gauge records whose raw captures were never retained remain declared and
unresolved; this repair cannot reconstruct evidence that does not exist.

### C-069 — a repair settled a claim without telling its entity

**Written with the repair-tool correction and its live-data regression.** The full suite found it
immediately after the first C-068 repair run.

### What happened

The normal Mind scorer writes a settlement into three related places: the current claim register,
the append-only events journal and the predicting entity's notebook. `repair_record.py` updated the
first two but omitted the notebook. One newly due claim therefore existed as settled in the register
without the feedback event that its entity reads on the next round.

Thirty-seven older notebook settlements also predated stable `claim_id` fields. A count-only check
could say that the two sides agreed while being unable to prove which claim any legacy line meant.

### Correction

The repair now reconciles stable claim identities after rescoring and appends any missing keyed
notebook notification under the same live-data lock. The current record received 38 keyed notices:
37 identity backfills for legacy notifications and one notice that was genuinely absent. The old
append-only lines remain intact.

The regression creates an already-settled claim with no notebook notice, proves the repair adds it
once, then proves a second dry run finds nothing pending. The record-shape gate now compares the set
of stable claim identities rather than two totals that could agree by coincidence.

### Honest verdict

All 46 currently settled claims now have a keyed entity notification, and the repair's next dry run
reports zero pending notices. Thirty-seven older unkeyed notebook lines remain as historical events;
consumers must use stable `claim_id` when materialising current settlement feedback.

## C-070 — the site said the observatory names itself, and every request wore a browser's name

**Written at the commit that carries this entry.** Found on 2026-09-15 during an independent review,
by reading the identity stored inside the newest permission capture rather than the sentence on the
page. Decided the same day by Semir Poturak: fix it for BEOPS.

### What happened

The public page says, in all four languages: *"We identify honestly as Beops-Research-Collect/1.0."*
The README said the same in English. The code did not do it. From some point after the first
receipts of 2026-09-08 (which went through `curl.exe`), every request to a source went through
`tools/net_fetch.js`, and that script took its headers from the shared Svemir header provider
(`lib/incognito.js`). That provider exists so that a request cannot be tied to its sender: it sends
a plausible desktop-browser persona and changes it per site and per day. The constant
`UA = "Beops-Research-Collect/1.0 ..."` in `collect_daemon.py` was still there, and nothing used it.

The newest S146 permission capture (2026-09-14T04:52Z) records
`user_agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Chrome/139.0.0.0 Safari/537.36`.
Collection receipts recorded `transport: node/verified TLS; incognito` and did not record the
identity at all.

### Why it matters more than a wrong sentence

The observatory's legal and ethical case rests on three claims: permission before collection, named
refusals honoured, and honest identification. The third one is what makes the second one possible.
A publisher can only refuse a visitor it can name. While the requests looked like a browser, a
publisher could not recognise BEOPS, could not write a rule for it, and could not ask it to stop.
The stored robots evaluation described a visitor that does not exist. Nothing here was used to get
past a refusal. The fourteen named refusals were never polled. But the record could not show that
to a publisher, and that was the point of the record.

### Correction

- `tools/net_fetch.js` sends one fixed identity to every source:
  `Beops-Research-Collect/1.0 (+https://3esign.github.io/beops/; <personal-address-removed-see-C-101>)`, with a
  `From` header. It no longer loads any Svemir module. The legacy prototype (`src/store.js`) sends
  the same name.
- Every collection receipt now carries `request_user_agent`, the identity that was actually sent.
- `research/test_honest_identity.py` fails the gate if a source transport borrows a persona again,
  or if the daemon's label and the identity it sends drift apart.
- All permission captures made under the persona are re-taken under the real name by the existing
  weekly re-check (`legal_capture.py --recheck-collectors`), run at once rather than waiting for its
  schedule. A source whose answer changes under the real name is recorded as changed.
- The Svemir header provider is still used for the project's own publication traffic to GitHub
  (`GIT_HTTP_USER_AGENT`, the public-site verifier). That traffic goes to our own repository and our
  own site, not to a source.

### Honest verdict

The sentence on the page is now true of every request to a source. It was not true for about a week
of collection, and the record from that week keeps its receipts as they were. Captures taken under the
persona stay in the evidence as history. They are replaced as the current permission, not erased.
One side effect helps: without the external provider, the public repository can run its collector
tests on a machine that has no Svemir. What would falsify this correction: a receipt after this
commit whose `request_user_agent` is not the name above.

## C-071 — the mind's gate checked that a number existed, not what it meant, and its Serbian lost to arithmetic

**Written at the commit that carries this entry.** Found on 2026-09-15 by an independent review of the
public monologue, and measured on three days of the mind's own record (175 attempts, 44 accepted).

### What happened

The validator accepted a number if it appeared in a fact the sentence cited. It did not ask what the
number was. The digest wrote a spread across stations as "PM10 in that hour: from 9 (A) to 53 (B)",
and the thinking models read it as a change in time. "PM10 values rising from 9 to 53" went public
again and again. The Skeptic wrote "PM10 values dropping from 85 to 63, air improving" at 19:23 UTC on
2026-09-14. In that hour PM10 had risen from 76 to 85, and 63 was PM2.5. That sentence was accepted
and voiced in Serbian. The same rule accepted "SEPA reported …", because `reports?\b` does not match
"reported". The echo guard compared exact 4-grams, so one template with new minutes in it looked new
fourteen times in a day. A Serbian rendering with a Cyrillic "о" inside a Latin word passed.

Separately, 16 of the 44 accepted thoughts lost their Serbian to a `TimeoutError`. A drip step has
180 s. Every model call released the model (`keep_alive: 0s`), so the Serbian voice, which is the
same model a few seconds later, paid a second cold load (84–93 s). A hidden `min(timeout, 120)` also
cut every call to 120 s, while the comment above it said 210.

### Correction

- A number keeps the role of the fact it came from. A number after a pollutant name must belong to
  that pollutant. "From X to Y" with a word of change must be one cited connection that carries X
  then Y. A word of change on a number that only a spread carries is refused.
- The digest words a spread as places: "compared across 31 stations: lowest 8 (A), highest 85 (B)".
- Putting words in a source's mouth is refused in every tense, for any named source.
- For the echo guard, a number is one token, so a template with new minutes is the same sentence.
- A word written in two scripts is refused.
- The model stays loaded for 60 s, long enough for the voice call and no longer. The only time limit
  is the step's own budget.
- `research/test_mind_roles.py` holds the published sentences as regressions. `tools/round_check.py`
  step 3 re-checks every accepted thought after this version against its own digest.

### Honest verdict

On the three recorded days the new gate would have refused 24 of the 44 accepted thoughts: 14 for
meaning, 9 as repeated templates and 1 as a source's words. About three more differ only because the
replay could not match every digest exactly. The mind will be quieter until the new digest wording
shows whether it prevents the misreading at the source. That can only be measured on new drops. The
60 s warmth reverses a choice made on 2026-09-12 (release after every answer), with Semir's approval
on 2026-09-16. What would falsify this correction: an accepted thought after 0.5.2 that reads a
spread as a change, or more than 10 % of voice renderings lost to a timeout.

## C-072 — the watch said "ok" for a week in which a source was heard in 58 % of its slots

**Written at the commit that carries this entry.**

### What happened

The watchman asked one question per source: were we asking within two cadences? That is a moment.
Over 24 hours on 2026-09-15 the citizen sensors were heard in 83 of 144 slots, parking in 66 of 96 and
most news feeds in about 65 of 96. The gaps fell on every source at once, which points at the machine
or the task rather than at a publisher. The public `watch.json` still said `late: 0`.

### Correction

A `coverage 24h` check reads the slot counts that the collector already writes and names every
collected source below 90 %. It does not read the receipts again. Low coverage turns the report LATE,
because that is true. It does not turn the watch process into a failure, because it is a finding
about the collection, not a fault of the monitor.

### Honest verdict

Until the collection itself becomes more complete, the public watch will show "late", and that is
the point. The paper must use the measured share, not "continuous".

## C-073 — C-071 gave the replay categories from a hand count; the script counts differently

**Written at the commit that carries this entry.**

### What happened

C-071 describes the replay of accepted thoughts against validator 0.5.2 as "14 meaning, 9 template,
1 source's words, ~3 mismatches". Those were counted by hand from the replay output. When the replay
was re-run by script for the paper (175 attempts, 2026-09-12 to 2026-09-15, 44 accepted then, 24
refused now), its own reason codes gave: role 15, echo 7, source 1, other 1.

### Correction

The script counts stand: 15 / 7 / 1 / 1, totalling 24. C-071's text is left as it was, beside this
entry. The categories are the validator's own reason codes; no person has labelled them.

### Honest verdict

The difference does not change the direction of C-071 (most refusals are numbers read in the wrong
role), but a count typed by hand reached the public ledger. What would falsify this correction: a
re-run of the same replay over the same mind record giving other totals.

## C-074 — the AI panel was told to connect what has no link, and to describe terrain it was never given

**Written at the commit that carries this entry.**

### What happened

The experimental AI panel (Gemini Flash through Antigravity, prompt v2) was instructed that at least one
cited fact "MUST" come from a domain other than air quality or weather, and to connect two or three facts
"with the urban relief (ridge, river basins, plain)". The context packet it received also stated, as a fact,
that "zero free parking spaces is a regular occurrence at night". The validator (citizen-v2) checked
numbers and UTC times only. The published result connected parking with river temperature and with wind,
called readings a day apart "simultaneous", described slopes, ridges and a fortress that no fact mentioned,
and said what is "usual" with no baseline. The author caught it from two entries on the public page
(16 September, 05:06 and 08:28 local time).

### Correction

- `research/AI_FEED_RELATIONS.json` names the only links the panel may draw: a physical mechanism or a
  same-quantity comparison, each with a maximum time gap and distance. Parking, rivers, air and weather
  are not linked unless a rule says so; statistics and population never share a paragraph with live
  readings.
- `tools/ai_feed_context.js` gives every fact its domain and the packet a `relations` list; the parking
  norm is removed.
- Prompt v3 (`research/03-models/AI_FEED_SYSTEM_PROMPT_v3.txt`) replaces the forced link with that rule and
  forbids invented terrain, unsupported norms and pattern claims while the record is short
  (`pattern_gate`: 14 days).
- Validator citizen-v3 refuses a paragraph that mixes domains without a listed relation, "simultaneous"
  readings more than an hour apart, terrain words absent from the facts, norms, pattern claims, and a
  title or question that implies a link the facts do not have.
- `tools/ai_feed_revalidate.js` re-read all 25 accepted entries against these rules:
  25 would now be refused (invented_terrain 23, unsupported_norm 13, unrelated_question 11, premature_pattern 7, unrelated_domains 7, context_mixed_with_live 3, false_simultaneity 3). Each carries a public quality flag in
  `research/AI_FEED_REVIEWS.json`; no entry was edited or removed.
- `tools/round_check.py` step 5 checks this repair; check 2.5 no longer mistakes the statistics'
  administrative geography for the population window (it was a false FAIL).

### Honest verdict

Every monologue the panel published under prompt v2 is now flagged: the fault was in our instruction,
not only in the model. The new rules are word lists and distance/time thresholds; they will refuse some
careful sentences and miss some careless ones, and the acceptance rate of the panel will fall. What would
falsify this correction: an entry accepted under citizen-v3 that links two facts with no listed relation,
or that names terrain absent from its facts.

## C-075 — a source we chose to stop was counted as a gap, and the monitor failed over an experiment

**Written at the commit that carries this entry.**

### What happened

Since C-070 the national news agency (S68) answers the observatory's named requests with HTTP 403, and the
permission gate stops it on purpose. The 24-hour coverage check (C-072) still counted its slots, so every
watch report opened with "S68 4 %", as if the collection had failed where the rule had worked. Separately,
the watch process exited 1 whenever the experimental AI panel had no accepted monologue within the hour;
the scheduler recorded that as a failed task, and the guard repeated it as a warning. The tick logs also
could not say why the collector ran only 127 of 288 five-minute slots in 24 hours: nothing recorded when a
tick finished.

### Correction

- `tools/watchman.py`: the coverage check leaves out sources the per-source check reports as blocked or
  paused, and names them; a late AI panel is reported but no longer fails the process.
- `tools/round_check.py` 4.2 recounts on the same basis; 4.3 checks that a gated source is not counted.
- `tools/collect_daemon.py` writes `timing` (collect and export seconds, finish time) into every tick;
  the watch prints how long it took.
- The record of processing (`research/07-legal/BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md`) still described a 24-hour public window and a 90-day headline period, and called the external AI use "classification". Its Amendment 1 (appended, old sentences marked, not erased) states the full headline archive, indefinite headline retention as the thing that could overturn the document, and exactly what the Gemini panel receives.

### Honest verdict

This removes a false alarm and a false failure; it does not raise coverage. The skipped collector slots
are still unexplained until the new timings accumulate. What would falsify this correction: a watch report
that omits a source which is enabled, permitted and below 90 %.

## C-076 — the collector starved behind every publish, and Windows skipped its slots

**Written at the commit that carries this entry.**

### What happened

In 24 hours the five-minute collector started 127 times out of 288. The timing added in C-075 and the
publish phase trace showed why. Each publish (every 30 minutes) holds the live write lock for about a
minute and then copies about 1.1 GB into a release workspace for five minutes. The collector runs at
the scheduler's background priority (7), which lowers its disk priority too. A tick at 21:13 UTC took
five minutes to write one Sensor.Community capture and was stopped at its ten-minute limit (0x41306).
The tick before it spent 102 s rebuilding the local snapshot while the publisher held the lock.
Windows does not start a task while the previous run is still going, so the next slots were skipped
(0x800710E0). The skipped slots fall in every publish window. That fits the 55–65 % coverage of the
five- and fifteen-minute sources better than any fault at the publishers.

### Correction

- `tools/beops_tasks.ps1`: Beops_Collect gets priority 4, as Beops_Publish already has.
  `research/_trail/c076/apply_collect_priority.ps1` applies only that setting to the live task and saves
  the task XML before and after.
- `tools/collect_daemon.py`: a tick rebuilds `public/live-snapshot.json` only when the file is older than
  ten minutes. The watch accepts counts up to 30 minutes old and the AI panel accepts 60.
- Tests: `research/test_collect_export_cadence.py`; `research/test_scheduler_scripts.py` now expects
  priority 4 for Beops_Collect; the two refresh tests in `research/test_collector_cadence.py` now run
  against an empty workspace instead of whatever snapshot the live tree happens to hold.

### Honest verdict

This is a diagnosis from two publish windows, and the effect is not measured yet. If 24-hour coverage of
the fifteen-minute sources stays below about 80 % after a day, the cause is elsewhere. The next candidate
is the size of each release copy (hard links or a hash cache). What would falsify this correction: skipped
collector slots that do not coincide with publish windows.

## C-077 — the panel compared two river gauges as if they read from the same zero

**Written at the commit that carries this entry.**

### What happened

The first observation accepted under citizen-v3 (21:27 UTC) set the Danube at Zemun, 166 cm, beside the
Sava at Beograd, 123 cm, as "the same quantity at two places". C-074 had listed water level among the
quantities that may be compared across places. But each gauge reads against its own zero, so the two
numbers are not on one scale: the comparison was ours, not the model's.

### Correction

- `research/AI_FEED_RELATIONS.json`: water level is excluded from same-quantity comparisons and from
  the confluence rule. Changes in level, discharge and water temperature can still be compared.
- Validator citizen-v3 also refuses a paragraph that cites the levels of two different gauges
  (`incomparable_gauges`). The re-review flags the 21:27 entry. The entry stays public.
- `tools/round_check.py` 5.3 counts entries written after the validator last changed.

### Honest verdict

The rules file is a list of physical facts written by hand, and this entry shows how one can be wrong
while looking reasonable. Every rule in that file should be checked the same way, gauge by gauge and
station by station.

## C-078 — the guard said UNKNOWN whenever the publisher was copying, and C-075 named the wrong cause

**Written at the commit that carries this entry.**

### What happened

C-075 said that the guard's exit code 1 came from the watch reporting a late AI panel. That was not the
main cause. Of the last 200 guard passes before 2026-09-17, 60 ended UNKNOWN (exit 1). In 54 of them
the only reason was `retention: TimeoutExpired`. All 54 ran at :17 or :47, while the publisher was
copying a release of about 1.1 GB to the same disk. Measured outside that window, `apply_retention.py`
takes 0.8 s. The guard allows it 60 s. The retention rules themselves were never in doubt: nothing is
due, headlines are kept indefinitely, and the oldest raw capture falls due in December 2026.

### Correction

- `tools/apply_retention.py` also prints the date on which the oldest raw capture falls due.
- `tools/guard.py` saves every retention plan it measures to `runtime/retention-plan.json`. A plan can
  only go stale in one of two ways: its due date arrives, or the policy file changes. The record only
  gains younger rows, so nothing else can make it stale. If the retention step times out, the guard
  reuses the saved plan only when all of these hold:
  - the plan is less than 24 h old;
  - it was made under a policy file with the same SHA-256;
  - it found nothing due under any rule;
  - it names a first due date that is still in the future.

  The line then says the plan was not measured again on this pass. In every other case the guard
  still says UNKNOWN.
- Eight new tests cover these cases, and two cover the new due date.

### Honest verdict

This fixes a symptom of the real problem. Every 30 minutes the publisher saturates the disk for about
five minutes. That hurt the collector (C-076) and it hurts the guard. The fix for the cause is a release
step that does not copy 1.1 GB each time. It is still open. Six further UNKNOWN passes came from
`schtasks` observations that timed out in the same windows; this change does not address them.

## C-079 — C-078 could not work on the real machine: no raw news capture is stored there

**Written at the commit that carries this entry.**

### What happened

C-078 lets the guard reuse its last retention plan only if that plan names a future due date. On the
machine that runs BEOPS, `data/live/raw` holds captures for eight measurement sources and none for any
news source listed under R1/R2. Headlines are kept indefinitely (R1). So the plan names no date at all,
and the reuse rule would never have applied. Every test passed because the test world stored a raw
capture and the real one does not.

### Correction

- When no raw news capture is held, `apply_retention.py` prints `first raw erasure falls due: none
  held`. The guard treats that as the cleanest plan there is: nothing held can fall due, and a capture
  stored later cannot fall due for 90 days. The other conditions from C-078 still apply: the plan is
  under 24 h old, the policy is unchanged, and nothing is due.
- One test now uses the situation found on the real machine.

### Honest verdict

This is the same mistake as C-018: success was checked in a test world, not on the artefact. There is
also a second finding. The record of processing and RETENTION.json say that raw news feeds are kept
for 90 days. On this machine no raw news bytes are kept under `data/live/raw` at all; the rows keep
only their SHA-256. That is stricter than the stated policy, not looser. The record should still say
what actually happens, in a later amendment.

## C-080 — every publish rewrote the permission evidence, and the disk it shares with the collector choked

**Written at the commit that carries this entry.**

### What happened

A release workspace is prepared every 30 minutes, and each one captured about 1.0 GB in 17,600 files.
In the two manifests read on 2026-09-17, copying the unchanging inputs alone took 286 s and 288 s.
Roughly 585 MB of that was `research/evidence`, the stored permission captures, which are written once
and never change. The source and the release workspaces are on the same disk. While the copy ran, the
disk queue reached 12–20. The collector (C-076) and the guard (C-078) lost their slots. A guard dry run
took 497 s, and a two-line git commit took 11 minutes.

### Correction

- `tools/prepare_release.py` now hard-links files under `research/evidence` into the release instead
  of copying them. It still records each file's SHA-256.
  - The stat check before and after linking still applies, and `os.path.samefile` must confirm that
    the link is the captured file. A changed input still refuses the release.
  - Hashes come from a cache keyed by size and modification time. Any entry older than 24 h is read
    from disk again.
- Everything else is copied as before. That includes rows, receipts, raw captures, AI feed files and
  model digests.
- If the disk cannot link, the file is copied. `BEOPS_RELEASE_LINK_EVIDENCE=0` turns linking off.
- The manifest records the same rows either way. It also records `linked_files`, `linked_bytes` and
  `evidence_bytes_hashed` among its timings.
- `research/test_release_links.py` has 10 tests.

### Honest verdict

The link shares bytes with the source. A build or test step that wrote into `research/evidence`
inside the release would therefore change the source evidence. No such writer was found: those steps
only read the folder, and deleting a release removes only the links. Still, that is a claim about
today's code, not a guarantee. This removes about 60 % of the bytes written per publish. The rest,
about 300 MB of rows and derived files, is still copied every time. Whether coverage and the guard
recover has to be measured over the next day.

## C-081 — C-080 linked the bytes but not the cost: the release still copied 20,000 small files

**Written at the commit that carries this entry.**

### What happened

C-080 was measured on the first publish after it, 2026-09-17 00:11Z:

- 2,395 evidence files (624 MB) were linked, and no evidence bytes had to be hashed again.
- The unchanging inputs still took 426 s to capture, against 583 s before C-080.
- About 20,000 small files were still copied one by one: collection receipts, raw captures, model
  receipts and digests, and AI feed entries, contexts and prompts. On this disk, the file count costs
  more time than the bytes.

### Correction

- `tools/prepare_release.py` now also links those paths. Every writer of them was read before the
  change, and each one does one of two things:
  - creates the file once (link-publish, `wx`, or create-if-absent), or
  - replaces the whole file (`os.replace`), which gives the source a new file and leaves the release
    pointing at the old bytes.
- `data/live/receipts/<sid>/PAUSED` is the one file rewritten in place, so it is never linked.
  Claims, temporary files, rows, ledgers and status files stay copied.
- `BEOPS_RELEASE_LINK_RECORD=0` switches this back without touching the evidence links from C-080.
- New tests cover which paths may be linked, show that PAUSED stays a copy that a later rewrite
  cannot reach, and show that a whole-file replacement in the source leaves the release unchanged.

### Honest verdict

The safety argument is a reading of today's writers. A future writer that opens one of these files in
place would change released bytes after capture. The stat check covers only the moment of capture,
not the rest of the build. Nothing enforces that rule in code except these tests. Whether the capture
time drops enough to free the disk must be read from the next manifests.

## C-082 — one unescaped ampersand in the B92 feed silenced the source

**Written at the commit that carries this entry.**

### What happened

From the morning of 2026-09-17 the watch reported S198 (B92) as late: "last attempt unparsed (HTTP 200)
... not well-formed (invalid token)". A diagnostic fetch made with the collector's own transport found
the cause: a headline containing "R&D" with a bare `&`. One such character makes the whole document
invalid XML, so no headline from that feed was recorded. S201 (Mašina) was late at the same time
because of a failed fetch. It parsed normally on the next attempt (21 rows), so there was nothing to
fix there.

### Correction

- `parse_rss` repairs exactly this one fault, and only after the first parse has failed: an `&` that
  does not start a character or entity reference becomes `&amp;`. Any other malformed XML still fails.
- The stored SHA-256 remains that of the bytes as received.
- Every row from a repaired feed carries `source_repair`, and so does the receipt.
- Three tests cover the repair, a clean feed with no repair note, and broken XML that must still fail.

### Honest verdict

This is the publisher's error. We now change their bytes before reading them, and we say so on every
row. The rows from the hours before this fix are lost to the record. Those gaps stay visible as missed
slots.

## C-083 — a failed fetch said only "fetch failed"

**Written at the commit that carries this entry.**

### What happened

S201 (Mašina) failed three hourly attempts in a row on 2026-09-17, at 05:03, 06:03 and 07:03 UTC. Each
receipt said only `fetch failed`. A diagnostic fetch at about 07:20 through the same transport
succeeded. Node's fetch keeps the real reason in `error.cause`, and the transport threw it away. From
the record alone, a refused connection, a reset, a DNS failure, a TLS failure and a timeout all looked
the same.

### Correction

- `tools/net_fetch.js` now writes the cause chain, up to three levels, into the receipt's `error`
  field. Examples: `fetch failed <- ENOTFOUND getaddrinfo ENOTFOUND host` and
  `fetch failed <- ECONNREFUSED ...`.
- One test uses a refused local connection.

### Honest verdict

This explains future failures; it does not explain the three that already happened. Whether S201's
failures come from its server or from this machine's network at those hours stays unknown until the
next failure is recorded with its cause.

## C-084 — the round check said PENDING for a page that had been live for a day

**Written at the commit that carries this entry.**

### What happened

Check 2.3 asks whether the built site names Gemini in its "Where this runs" footer. It read
`docs/index.html` in the working copy. Since the isolated-release change, the publisher builds `docs/`
inside a release workspace, so the working copy's `docs/` is never rebuilt. The check therefore
reported "not yet rebuilt by the publisher" on every run. Meanwhile the published page, whose hash the
publisher compares with the live site, has named Gemini since the change went out. This was found in
the full review of 2026-09-17.

### Correction

- 2.3 reads the working copy first, then the public mirror: `Beops-public` beside the repository, or
  `BEOPS_PUBLIC_ROOT` if that is set. It reports which page carried the name.
- If neither page carries the name, 2.3 does not pass. A missing mirror is also not a pass.
- Four tests cover these cases.

### Honest verdict

A check that can only say PENDING tells you nothing. Other round checks that read the working copy's
`docs/` have the same weakness and should be read with that in mind.

### Found while making this change

C-083 had changed `tools/net_fetch.js`. Check 0.4 counted "after the fix" from the newest commit that
touched that file, so C-083 silently reset the identity check for every source. A receipt for a
request that failed on the network also carried no `request_user_agent`, so a failure looked like a
missing identity.

- 0.4 now counts from the first commit that put the observatory's name into the transport.
- `net_fetch.js` records the identity it sent even when the request fails, and records none for a
  request it never sent.
- Network failures recorded before this change are skipped rather than counted as wrong.

## C-085 — untidy repository root and unrecorded trail files

**Written at the commit that carries this entry.**

### What happened

The review of 2026-09-17 found three untracked items at the repository root. None was created by
BEOPS code:

- `temp_entries/`: a one-off copy of 919 AI-feed entries and receipts from 12–15 September, last
  written on 2026-09-15 at 10:58. It was not growing, and it did not duplicate `runtime/ai-feed/entries`.
- `agy.log` and `observer-schema.json`: leftovers of one Antigravity run started from the repository
  root instead of its work directory.

Seven trail files from the release rehearsals of 2026-09-14 were also never committed, although
their sibling files were: `candidate10-*` and two r05 files.

### Correction

- The three root items were moved, not deleted, to `_to_delete/2026-09-17/`. `_to_delete/`, and
  those three names at the root, are now in `.gitignore`.
- The seven trail files are committed beside their siblings.

### Honest verdict

This is housekeeping. The one thing it prevents is a later `git add .` sweeping a model's scratch
output into the record.

## C-087 — the permission capture treated a large response as a failed one

**Written at the commit that carries this entry.**

### What happened

`tools/legal_capture.py` says that a large body "is read up to a cap and the truncation is recorded
rather than the capture being allowed to fail". It did not do that. The transport stops reading at
2 MB and returns `Response exceeds 2097152 bytes` with no body, and the capture counted that as a
failed fetch.

In C-086 this marked two sources incomplete although their status, headers, robots.txt and terms had
all been read:
- the RZS municipal tables under S148 (3–11 MB);
- the DanubeHIS latest-values page, S223 (2.2 MB).

S148's newest ledger line said "unknown" for about half an hour. No collector polls S148.

### Correction

- An oversized HTTP 200 is now recorded in `truncated_urls` and in the stored headers. It is not a
  failure.
- Every other error, and every non-200 status, still fails the capture.
- An opt-out header on an oversized response still refuses.
- S148 was recaptured with the two tables that answer within the timeout. 050204IND01 (46 MB) timed
  out and is left out. It uses the same path prefix, so the same robots verdict applies.
- S223 was recaptured.
- Three tests cover these cases.

### Honest verdict

The capture never needed the payload, only its status and headers, so this changes no permission
reading. It does mean a truncated capture no longer stores a hash of the data it permits.

## C-088 — four official notice sources enabled

**Written at the commit that carries this entry.**

This is not a correction. It is recorded here because it changes what the record collects.

The permissions captured in C-086 now have collectors:
- **S219**: Meteoalarm warnings for Belgrade (region RS003), in sr-Latn only.
- **S220**: RHMZ UV-index forecast for Beograd.
- **S221**: RHMZ heat- and cold-wave warnings for Beograd.
- **S222**: the GZZJZ Beograd report listing.

**How they are recorded.** Each is kept as a notice, the same way headlines are: title, link and the
time the source states.
- Their numbers go into named fields beside the text: warning level, colour and type, validity window,
  UV index, and a reported week as written in the title. None of them is a measurement.
- Every row is marked `parameter = notice`, so the baseline, agreement and latency tools skip it.

**Honest verdict.** The UV index is a forecast, but the record has no rendering path for forecast
values yet. It is kept as a notice rather than given a state the page cannot show. S222 only lists
reports; reading the weekly figures from each report is a later parser. S223 (DanubeHIS), S224 (MUP
open data) and the BVK faults route stay without collectors for now.

## C-089 — C-086 was assigned to a permission capture and never given a heading in the ledger

**Written at the commit that carries this entry.**

### What happened

Commit `10274bf` was titled `feat(sources): capture permission for six new senses and three new routes (C-086)`.
The identifier C-086 was recorded in `LOG.md`, `LEDGER.jsonl`, `SOURCE_REGISTRY.json` and `COLLECTORS.json`,
and subsequently cited in the texts of C-087 and C-088. However, no `## C-086` heading was added to
`CORRECTIONS.md`.

Because `research/test_corrections_published.py` verifies that every number between 1 and the highest
published correction is present in the public list or declared in `NEVER_WRITTEN`, the unheaded C-086
caused `test_every_number_the_ledger_uses_is_published_or_declared_missing` to fail. As a result, the
research test suite failed during `publish_tick.bat`, preventing `Beops_Publish` from updating the public
mirror and causing the watchman to report a stalled public site.

### Correction

- C-086 is recorded here as having been assigned to the permission capture of 2026-09-17 (S219–S224, S04/S11/S148)
  without a dedicated ledger heading.
- C-086 is added to `NEVER_WRITTEN` in `research/test_corrections_published.py`, documented by this entry.
- `tools/correction_times.py` is run to refresh `CORRECTION_TIMES.json` with C-089.

### Honest verdict

This was an omission in ledger maintenance during the morning source additions. The capture itself was real
and verified by byte-level evidence; only its publication heading was missing, which the test suite correctly caught.

## C-090 — S223 DanubeHIS river gauge collector and parser enabled

**Written at the commit that carries this entry.**

This is not a correction. It is recorded here because it changes what the record collects.

The permission captured in C-086 and recaptured in C-087 now has an active collector and parser:
- **S223**: DanubeHIS latest water levels for the Danube river basin (ICPDR).
- Stations in scope: Beograd (Sava), Zemun (Dunav), and Pančevo (Tamiš).
- All times stated in timezone Europe/Vienna; converted to UTC via `belgrade_local`.
- Water level in cm recorded as scalar; tendency and interval kept as metadata attributes.
- Missing/non-numeric values preserved with `result = None` and `resultQuality = "missing"`.
- Byte budget capped at 4,000,000 bytes; CC BY-NC-SA 4.0 licence tracked.
- Offline unit tests in `research/test_collect_daemon.py` verify station extraction, timezone conversion, scalar semantics, missing value handling, and parser registration.

### Honest verdict

Verified with live probe and offline unit tests. Only in-scope stations around Belgrade are extracted. Upstream and international stations remain in raw responses (under data/live/raw/S223/) but are excluded from observation rows.

## C-091 — S11 BVK unplanned network faults and water tankers enabled

**Written at the commit that carries this entry.**

This is not a correction. It is recorded here because it changes what the record collects.

The permission captured under S11 for the new route `https://www.bvk.rs/kvarovi-na-mrezi/` in C-086 now has an active collector and parser:
- **S11**: JKP Beogradski vodovod i kanalizacija (BVK) unplanned water network faults and water tanker deployment locations.
- Route switched from general PR RSS feed (`/feed/`) to live street-level network faults (`/kvarovi-na-mrezi/`), directly matching the operational model of EDS power outages (S12/S54).
- Parses daily fault toggles by date (e.g. `17.09.2026`) and municipal outage listings with estimated repair windows (e.g. `ДО 22:00`).
- Parses water tanker deployment locations and vehicle counts from `#cisterne`.
- Each item is recorded as a text notice (`parameter: "notice"`, `kind: "text"`) with metadata attributes (`notice_type`, `repair_window`, `municipality`, `streets`, `tanker_count`).
- Publication instant is not given by source; `phenomenonTime` is unknown with explanation, and `resultTime` is set to the fault day.
- Offline unit tests in `research/test_collect_daemon.py` verify toggle parsing, repair window extraction, municipality/street splitting, water tanker counts, deduplication key stability, and parser registration.

### Honest verdict

Verified with live probe and offline unit tests. Notice rows use `parameter: "notice"` in conformance with the parameter semantics contract so baseline, agreement, and latency estimators skip them. Water outages and tankers are captured at the municipal and street level.

## C-092 — S224 MUP open-data traffic accidents collector and parser enabled

**Written at the commit that carries this entry.**

This is not a correction. It is recorded here because it changes what the record collects.

The permission captured under S224 on data.gov.rs in C-086 now has an active collector and parser under decision D-004:
- **S224**: MUP traffic accidents by police administration and municipality - open data on data.gov.rs (SODL).
- D-004 decision holds: MUP's deliberate open-data publication on data.gov.rs is treated as a separate source under the Serbian open-data licence (SODL); S204 (mup.gov.rs) remains refused and is never polled.
- Permitted collector route: `https://data.gov.rs/api/1/datasets/podatsi-o-saobratshajnim-nezgodama-po-politsijskim-upravama-i-opshtinama/`.
- Continuous collector polls the dataset udata API metadata and produces notices for published monthly/annual accident dataset releases (`format`, `filesize`, `checksum_sha1`, resource link).
- Dual-mode parser `parse_mup_accidents` (and dedicated `parse_mup_xlsx`) processes binary OpenXML (.xlsx) monthly road traffic accident tables:
  - Filters police administration `BEOGRAD` and the 17 Belgrade municipalities.
  - Converts local Europe/Belgrade timestamp (`DD.MM.YYYY,HH:MM`) to UTC via `belgrade_local` (handling winter CET UTC+1 and summer CEST UTC+2).
  - Preserves geolocation coordinates (`lat`, `lon`), severity (`Sa poginulim`, `Sa povredjenim`, `Sa mat.stetom`), accident type, detail description, and accident ID.
  - Zero third-party dependencies: uses standard library `zipfile` and `xml.etree.ElementTree`.
- Offline unit tests in `research/test_collect_daemon.py` verify both XLSX row extraction (filtering, UTC time conversion, coordinates, severity) and udata API resource parsing, deduplication key stability, and parameter semantics (`kind: "text"`).

### Honest verdict

Verified with live probe and offline unit tests. Both the data.gov.rs API endpoint (for continuous automated discovery) and monthly XLSX binary payloads (for granular Belgrade accident records) are handled. Notice rows use `parameter: "notice"` in conformance with the parameter semantics contract so baseline, agreement, and latency estimators skip them. MUP's closed door on mup.gov.rs (S204) remains strictly honoured.


## C-093 — the history builder ignored the windows its own policy declares

**Written at the commit that carries this entry.**

This is a correction, and a second one inside it.

`research/HISTORY_QUALIFICATION_POLICY.json` has declared `windows_days` `[7, 14, 30]` since it was written, and `tools/history_qualification.py` refuses any other value. The builder never read the key. It wrote one file spanning `MAX_DAYS = 92`, and nothing noticed, because a gate that checks the policy is not a gate that checks the builder against the policy.

What that costs is arithmetic, not opinion. The published `public/history.json` is 34,148,782 bytes at 220 hours of history. At 92 days it is about 340 MB. GitHub refuses a file over 100 MB, so publication would have stopped at roughly 645 hours — about eighteen days from 2026-09-18. There was no error message anywhere. The deadline was only in the multiplication.

Fixed in `29762cf`: the builder also writes `public/history-7d.json`, `-14d` and `-30d`. The full record is unchanged and no reader uses the windows yet, so nothing the site shows can have moved.

Inside a window the same reading is now written once instead of three times. Measured over all 70,978 hourly buckets of the 7-day window: `last_received` was never once different from `last_by_measurement` — 65,657 identical, 0 differing, 4,428 received rows with no measurement time of their own — and `last` was never once different from `last_by_measurement["v"]`. Those two nested objects carried 71.6% of every byte and `last` another 5.3%. A repetition is not a reading, so the repetition is dropped, `last_same` records that it was one, and the reader restores it; a value that ever does differ is written out in full.

| file | bytes | series | hours |
| --- | --- | --- | --- |
| `public/history.json` | 34,148,782 | 1098 | 220 (unchanged) |
| `public/history-7d.json` | 16,168,605 | 476 | 168 |
| `public/history-14d.json` | 21,783,672 | 1098 | 220 |
| `public/history-30d.json` | 21,783,672 | 1098 | 220 |

The 14-day window covers the same 220 hours as the full file and is 36% smaller. The 7-day window is bounded: it stays near 16 MB however long the history grows.

Verified by round trip rather than by reading the patch. The rows are folded in memory, each window is cut from that fold, and every bucket of every window is asked to give the original back under the rule a browser would apply. 265,147 buckets, 0 failures. The full research gate passes: 88 groups, all of them.

### The second correction, inside the first

The comment written with that change said `value_sum` is omitted from a window "because mean and the valid count carry it". That is not true. `mean` is rounded, so `mean * valid` returns the sum only to the mean's own precision. Measured over the 87,028 buckets of the full record that carry both, 66,122 do not return the sum exactly, and on very small values the gap reaches 3% — worst case S146 CO at 2026-09-09T10, `value_sum` -0.001067825 against `mean * valid` -0.0011. The comment is corrected to say what is true: the window omits the exact sum, and anything that needs it reads `history.json`, which keeps it. Nothing outside the builder reads `value_sum`; `tools/build_city_view.py` is the only other mention and it reads the full record.

Rounding itself is deliberately left alone. It would save 4 to 6 percent of the window and it would cost accuracy, and how many decimals each parameter honestly carries has not been decided.

### Honest verdict

The window files exist, they are correct, and nothing reads them yet — so the eighteen-day deadline still stands. It is removed only when `beopsView` takes the smallest window that covers the requested range and `tools/build_site.py` copies the windows into the site. That is a change in behaviour, with the suite run before and after, and it is not part of this entry.

## C-094 — nothing asked whether a model could answer, so nothing knew that none could

**Written at the commit that carries this entry.**

This is not a correction of a published number. It is recorded here because it changes what the record is able to notice about itself.

Between roughly 2026-09-17 21:00 and 2026-09-18 06:00 this observatory produced no observation at all, and every scheduled task reported success throughout. Collection never faltered: `Beops_Collect`, `Beops_Organ`, `Beops_Guard`, `Beops_Watch` and `Beops_AIFeed` all returned 0 on schedule. What stopped was thinking. `mind-tick` wrote `organ_silent, calls: 0, reason: model daemon not answering`; `organ-tick` wrote `waiting_total: 2800, waiting_eligible: 2673`; `watch-tick` wrote `stalled mind: newest drop 547 min ago`. The measured cause was that no model daemon was running — no `ollama` process, nothing listening on 11434, the HTTP probe refused — and the one CLI bridge that could have taken over had an expired login, which the Claude CLI states plainly when asked: `Failed to authenticate: OAuth session expired and could not be refreshed`.

Neither state was hidden. Both were sitting in files, and both were reachable in seconds. Nothing asked.

Two changes follow from that, and neither of them tries to make a model appear.

**A second reviewed route.** `research/AI_FEED.json` carried exactly one provider, Antigravity/Gemini Flash, which is why every monologue the site has shown came from Gemini. It now also carries the Claude Code CLI, reached the same way: `tools/ai_feed_providers.js` already implemented the `claude-cli` adapter in safe mode, with built-in tools, MCP, slash commands and session persistence all disabled, and with tool isolation verified from the CLI's own init event before any answer is accepted. Availability comes from Svemir's live CLI menu, not from a key — there is no API key on this path, and `research/test_ai_feed_probe.py` refuses the probe source if one ever appears in it. The provider is restricted to the `sonnet` and `haiku` aliases; `opus` is not spent on a five-minute cadence. Until the CLI login is renewed the route reports `degraded` and is never called, which is the honest state rather than an error.

**A probe that asks.** `tools/ai_feed_probe.js` asks every configured provider whether it is available and, with `--live`, whether it actually answers and how quickly. Availability costs nothing because it is the menu's own answer. A live probe spends one small request per provider and is the only thing that separates a route listed as ready from a route that replies. An empty reply is recorded as a failure, not as an answer. Every run appends one line to `runtime/ai-feed/probe.jsonl`, including a run that finds nothing — a probe that goes quiet when everything is down is the failure it was written to catch — and the exit code is 1 when no provider is available, so a watcher needs no parser.

Its first run on the live system, seventeen seconds after it was installed, read:

```
gemini    antigravity-cli  unavailable   reason: probe-required
claude    claude-cli       unavailable   reason: degraded
0 of 2 available; no model was called
```

Twenty-five minutes earlier the same question had answered `gemini: available, gemini-3.8-flash-low`. That flap is exactly what a record of this kind is for: the feed had been alternating between working and unavailable for hours, and nothing had written it down.

### A third thing, found by trying to prove the first two

The research gate could not be run to completion while this was being written, and the reason is not a failing assertion. `research/test_ai_feed.py` gives the node contracts 25 seconds. Measured on this machine today, with 0.67 GB of 7.96 GB free and 43 node processes running, that file passes **alone in 15 seconds** — and inside the gate, with a Python interpreter and the rest of the suite competing for the same memory, it crosses 25 and is reported as an error. A test whose verdict depends on how busy the machine is has stopped being a test. The budget is raised to 120 seconds here, which still sits well inside the gate's own 300-second bound per group, so a genuine hang still fails — just not a slow morning. `research/test_ai_feed_probe.py` is written with the same budget for the same reason.

This is the same failure class that rolled back C-089: a machine below one gigabyte of free memory makes honest tests lie, and the lie is always in the direction of failure.

### Honest verdict

Nothing here restores an observation. The mind and the news organ reach a model only through Ollama over HTTP; they have no CLI route at all, so while the daemon is down they stay silent whatever the feed can do. That door is not opened by this entry. What this entry changes is that the silence is now answerable in one command instead of being inferred from three logs.

## 2026-10-27 — M-v4: unsupported outdoor window and lift advice

**What was published.** The bridge M4 ending 10:15:47Z recommended 11–15 local
as the preferable outdoor window and shorter exposure in one neighborhood.
The editor essay ending 11:38:41Z called noon the best time for outdoor
activity and airing a room. M1 record 2026-10-27T00-46-19-462Z had suggested freely using
a lift because no outage notice appeared for that day.

**Why the inference was unsupported.** Two prior snapshots and an unsourced
ABC paragraph do not establish the best future time, a same-sensor network,
or a local exposure recommendation. Absence of an outage notice is not
evidence of reliable lift operation.

**Correction.** Source records and original validation files remain unchanged.
The appended editorial register identifies all three raw IDs. The adapter
publishes their corrections and withdraws their featured action cards.
The landing page features only v4 action records and folds the corrected
essay's original prose. M1/M2/M4/M5 preserve exact evidence snapshots; a
revision of a validator verdict is a new linked file.

**Limit.** Citation IDs, hashes and numerical checks do not verify semantic
entailment. M0/M3 and the historical organ output have not all been audited.
No claim that every remaining sentence on the site is correct.

## C-095 — the 2026-11-30 audit: one wrong public band, three verification defects, two mixed quantities and an unanchored ledger

**Written at the commit that carries this entry.**

**State at the time of writing.** Every fix below is in commit `6366bc2ca` on the branch
`popravke-audit-2026-12-01`, in a separate working tree. That branch is **not merged and not
published**. Merging it starts a GitHub Pages publish, so the merge waits for Semir's confirmation.
Until then the live site still behaves as described under *What it said*. If the branch is never
merged, this entry is a record of defects that are still live, not of defects that were fixed.

All before/after figures were computed on one frozen read-only snapshot (`now = 2026-11-30T22:36Z`),
with the old and the new code on the same data. The working notes are
`BEOPS_POPRAVKE_2026-12-01.md` and `BEOPS_DUBOKO_ISTRAZIVANJE_2026-12-01.md` in Svemir session
`c1796075837167guyh`.

### 1. EAQI: PM10 "Extremely poor" started above 325 µg/m³; it starts above 270

**What it said.** `EAQI_BANDS["PM10"]` in `tools/v2/build_state.py` was `[15, 45, 120, 195, 325]`.
The revised European Air Quality Index (EEA; ETC HE Report 2024/17) has *Very poor* at 196–270 and
*Extremely poor* above 270 µg/m³. An hourly PM10 value in (270, 325] was therefore shown as level
5/6 instead of 6/6. That understates the worst category and the advice attached to it. The index is
computed for the city headline (mean of stations) and for each station on the map (`mapa-lite.json`).

**Correction.** The band is 270. The other four pollutants' bands already matched the revised table
and are unchanged. Limit of this check: the exact band values were compared with published listings
of the revised index (the EEA index page and secondary tables), not read from the report's own table.

**How much it touched.** Counted in the stored S146 rows (2026-09 to 2026-11): **15 distinct
station-hours** have an hourly PM10 in (270, 325], at 8 stations, from 2026-09-13 to 2026-11-27.
Eight fall in the episode of 24–27.11, four of them at Zeleno brdo, with the highest value 323.0. At
those hours a station-level index would have read 5/6 where the revised index gives 6/6. The city
headline index, built from the mean of stations, was not recomputed for those hours. It was not checked which of those hours actually fell inside a published edition of
`mapa-lite.json`, so 15 is an upper bound on what was shown wrongly, not a count of it.

**A claim that was refuted, recorded so that nobody "fixes" it later.** The audit also said that the
PM index should be computed from 24-hour running means. That is wrong for the revised index: it uses
**hourly** concentrations for PM2.5 and PM10 as well (ETC HE 2024/17). The 1-hour input was right
and stays.

### 2. D-006: forecast skill was scored on unmatched hours, from a rounded MAE

**What it said.** `skill_vs_persistence = 1 − MAE_model / MAE_persistence` took the model error over
all 159 paired hours. It took the persistence error only over the 135 hours that also had an
observation 24 h earlier. Model and baseline were therefore scored on different hours. The
persistence MAE was also rounded to display precision before the division (SO2 0.96 → 1.0).

**Correction.** Both errors are taken over the same 135 hours and from unrounded sums. The new
fields are `n_pairs_skill` and `mae_upareno`. On the same snapshot:

| pollutant | skill before | skill after |
|---|---|---|
| PM2.5 | 0.522 | 0.522 |
| PM10 | 0.522 | 0.559 |
| NO2 | −0.023 | **+0.060** |
| O3 | 0.368 | 0.355 |
| SO2 | −11.0 | −10.21 |
| CO | −0.30 | −0.094 |

NO2 changed sign, which means the old number described the choice of hours and not the forecast.
**Nothing public moved.** The gate is still `measuring` (6 of 14 days), `prognoza_sutra` is `null`,
and the PM2.5 skill that decides the gate is unchanged.

### 3. D-006: the gate looked only at PM2.5, so an opened gate would have drawn every pollutant

**What it said.** The skill condition of D-006 Amendment 3 reads PM2.5 alone. Once it opened,
`prognoza_sutra` would have drawn all six pollutants, including SO2 (skill −10.21) and CO (−0.094).
On the verified hours both are worse than "tomorrow like today".

**Correction.** There is now a publish condition per pollutant (`javno`): skill > 0 on matched hours.
Today SO2 and CO are withheld (`kapija.zadrzani_polutanti`). This condition never reached the public,
because the gate has not opened. A stricter condition that also bounds bias for every pollutant is
recorded as a decision, not as a correction: D-006 Amendment 4 in `research/DECISIONS.md`.

### 4. D-006: the public "tomorrow" series was not the quantity that was verified

**What it said.** Amendment 3 verifies the **mean of the CAMS values at H and H+1** against the SEPA
hourly mean for [H, H+1). The series written into `prognoza_sutra.hourly` was the **instantaneous**
value at H. Measured on the same 159 hours, the instantaneous value had a larger error than the one
the page would print beside it:

| | MAE instantaneous | MAE hour mean | difference |
|---|---|---|---|
| PM2.5 | 5.997 | 5.419 | +10.7 % |
| PM10 | 8.058 | 7.478 | +7.8 % |

**Correction.** The public series is the hour mean (H, H+1), the verified quantity, and
`prognoza_sutra.satna_vrednost` says so. This never reached the public either.

### 5. D-009: the MODIS night heat-island figure mixed two satellites, and an agreement was read as an accuracy

**What it said.** `night_modis.delta_vs_kosutnjak_c` pooled every clear night from Terra (overpass
about 22:30 local) and from Aqua (about 01:30). These are two different points in nocturnal cooling,
and the sensors contributed different numbers of nights, so the pooled value was weighted by
whichever sensor happened to see more clear nights. On two blocks the sign depends on the sensor:

| block | Terra (nights: Δ °C) | Aqua (nights: Δ °C) | pooled, old |
|---|---|---|---|
| B06 Ušće | 20: −0.43 | 11: +0.48 | −0.11 |
| B11 Mirijevo | 8: −0.89 | 11: +0.37 | −0.16 |

Separately, `uncertainty_c` (±0.20 °C, ±0.25 °C on B09) is the agreement between the RTE+M2b
reconstruction and the USGS ST product (self-check MAE 0.188 °C, n = 477). It is not the absolute
accuracy of Landsat surface temperature. Published validations of that product report errors of
about 1–2 K.

**Correction.** The night figure is now summarised per sensor (`po_senzoru`). The headline delta is
the equal-weight mean of the two sensors. The pooled value is kept as `delta_vs_kosutnjak_c_sve_noci`,
and `znak_isti_po_senzorima = false` marks B06 and B11: on those blocks the sign of the night heat
island is **not established**. A new field `toplota_blokovi.nesigurnost` states what `uncertainty_c`
means and sets block differences below about 2 K as non-findings. The existing field is unchanged.
None of this is on a page: `toplota_blokovi.json` has no UI by D-009. The per-sensor values enter the
state file only after the next tick of the satellite collector. Further limits of this layer (pixel
size, view angle, the reference's terrain) are recorded in D-009 Amendment 1, not here.

### 6. Hronika: the public page measured its forecasts against a coin, not against the base rate

**What it said.** `v2/public/komentar.js` printed the Brier score with the gloss "(0 je savršeno,
0,25 je bacanje novčića)". That reference flatters the score. Of 524 judged projections, 400 came
true (base rate 0.763), and a constant forecast of 0.763 for every projection scores
0.763 × 0.237 = 0.181. Hronika's Brier score is 0.193, so its Brier skill against that climatology is
**−0.068**: its stated probabilities are, so far, slightly worse than saying the base rate every
time. Brier below 0.25 was true and was not evidence of skill.

**Correction.** The score now carries `bazna_stopa`, `brier_klima`, `bss_klima` and calibration bins.
The page compares the score with the base-rate constant and says plainly whether the stated
probabilities beat it. The same feedback is also given to the model that writes the projections, in
the later commit `49e0bdf4f` on the same branch: see D-010 in `research/DECISIONS.md`.

### 7. The permission ledger had no anchor outside this machine

This is not a wrong number. It is recorded because it changes what a stranger can check.
`LEDGER.jsonl` (1,556 entries at the audit) is append-only by rule. Before this change, nothing held
outside this machine could show that its earlier states were not rewritten. Now
`v2/state/provenance-anchor.json` carries the ledger's SHA-256, byte length, entry count and the hash
of its last line. `tools/v2/publish_state.py` copies all of `v2/state/` into every public V2 commit,
so each publish fixes the ledger's state no later than that commit. This is weaker than an RFC 3161
or OpenTimestamps stamp, because the time is GitHub's commit time and not a timestamp authority's.
The file says that about itself.

### Honest verdict

One defect was in the public code path: the PM10 band (§1), with at most 15 station-hours affected.
§6 was a misleading public gloss. Everything in §2–§5 was
found before any forecast number or thermal figure reached a page. The verification is one frozen
snapshot, not a period. The D-006 window is 6 days without a pollution episode, so the error on high
PM hours is still not known. What would falsify the fixes: a skill that changes sign again when the
same hours are re-scored, or a PM10 hour above 270 that is still shown as 5/6 after the merge.

## C-096 — the provenance README claimed more than a capture holds, and described an identity it no longer sent

**Written at the commit that carries this entry.**

`research/08-provenance/README.md` is the front door to this folder, and four of its statements were
wrong or stronger than the record. Each is corrected **in place, beside the old wording**. The old
words are struck through, not deleted, and each correction is dated and names this entry.

1. **The subtitle** said a capture is "the stored proof that we were allowed to have it". A capture
   stores what a site's `robots.txt`, headers and terms said at one moment. `robots.txt` is a
   crawler-exclusion convention (RFC 9309), not a legal grant, as `EDGE_CASES.md` E-002 already said.
   C-008 corrected the same overstatement in `INDEX.md` on 2026-09-06 and left the README untouched.
   It now reads "the stored record of the access checks we made before taking it".
2. **A `404`** was called "the statement *no restrictions stated*" with no qualifier. The words stay,
   with E-002's qualifier added: it is not permission granted, an absence is not a grant, and a `5xx`
   or an unreadable file is unknown.
3. **`robots_verdict.json`** was described as the verdict of `urllib.robotparser`. Since C-004 and
   C-005 (2026-09-06) it has been the verdict of two engines, `urllib.robotparser` and an RFC 9309
   longest-match matcher. Both are recorded per path, and a disagreement is unknown (`null`), never
   the stricter or the looser answer. The README also did not say that a ban in a group naming an AI
   crawler is applied as binding (`tools/legal_capture.py`).
4. **Rule 3** said "the collector always sends `Beops-Research-Capture/1.0`. There is no mode that
   disguises who is asking, and no proposal to add one will be accepted." Since 2026-09-26 the
   permission captures send the browser persona of the shared `lib/incognito.js` boundary (via
   `tools/network_identity.js`, `tools/transport.py`, `tools/net_fetch.js`). For example, capture
   `S81/20261128T172621Z` sent a Linux Chrome 138 User-Agent and `S31/20261130T013651Z` a Windows
   Edge 139 one, and each `MANIFEST.json` records the agent actually sent. A paragraph added at the
   top of the README on 2026-09-26 said this, and rule 3 below it went on saying the opposite for two
   months. The constant `Beops-Research-Capture/1.0` survives in the code only as a fallback label.
   The API sources decided under D-005 (S141, S142) and D-006 (S07, S07_aq) do send the honest
   `BEOPS-observatory/1.0` agent with a contact route, as those decisions require.

### Honest verdict

Nothing collected, refused or permitted changes with this entry. What changes is that the README
no longer claims an identity the permission captures do not send. The persona itself is a
transport policy set by the workspace instruction of 2026-09-26, and this entry neither defends nor
reverses it. It is recorded here because "we identify honestly" was the README's own words, and a
reader was entitled to rely on them. Residue that this entry does not fix: the docstring at the top of
`tools/legal_capture.py` still describes the `robots_verdict.json` of the urllib-only era.

## C-097 — the Barič map called non-potable water "household water" in Chinese, and 61 smaller translation faults

**Written at the commit that carries this entry.** Published 2026-12-22, V2 push `b1c67252` (09:27:31Z).

The en/zh/de editions of `v2/baric/mapa/` went live at 08:58Z on 2026-12-22 (C-commit `4cf77bec5`)
with a translation no second reader had checked. A second model (GPT-6) then reviewed all 167 strings
of `tools/baric/prevod.json`: 1 critical, 21 important, 43 style. 62 changes were applied (`2fd0cd4cf`),
3 were declined. The Serbian edition did not change, byte for byte. The wrong wording stays here, beside
the right one.

1. **Critical, zh.** Technical water was `生活用水`, which a Chinese reader takes as household water,
   drinking included. The page said "not for drinking" beside it, but the label itself contradicted
   the warning. Now `非饮用水` (non-potable water) in the label, the legend, the tank card and the page
   description. Live with the wrong word: 08:58Z to 09:27Z, about 29 minutes.
2. **Important, en.** "Technical water" is not an English term for this; now "Non-potable water".
3. **Important, en/de/zh.** A landmark placement said more than the announcement: "the tanker is next
   to it" / "der Tankwagen steht daneben" / `在其旁边` for the Serbian "kod pošte" (at the post office).
   Now "near the post office" / "in der Nähe" / `在邮局附近`. Likewise "the stand is opposite" for a church.
4. **Important, en/de/zh.** "Streets are known, exact position is not" narrowed "položaj nepoznat"
   (position unknown) to the exact position only. Now "The location is unknown."
5. **Important, zh.** `集装箱` (shipping container) for the rubble container; now `建筑垃圾箱`.
6. **Important, en.** "Registry office" for the office where damage is reported; now "Office for
   submitting damage reports".
7. **Important, de.** "Gehbehinderte" for people who cannot get to an aid point; the announcement means
   the bedridden ("nepokretni"); now "Bettlägerige", zh `无法行动者`.

The full before/after list is `git show 2fd0cd4cf -- tools/baric/prevod.json`.

### Honest verdict

The record and the points on the map did not change. What changed is that a Chinese reader of a page
about a drinking-water emergency was, for 29 minutes, shown a label that could be read as drinkable.
The guard that should have caught it did not exist: the publish test checked that every string had a
translation, not that the translation meant the same thing. A test now fails if `生活用水` or
"technical water" returns. Residue: the second reader was a model, not a native speaker of any of the
three languages; the remaining translations are unreviewed by a human, and this entry would be
falsified by a native reader finding a meaning-changing error the review passed.

## C-098 — the 30-day history gate counted only unsealed receipts, so no source could ever pass it

**Written at the commit that carries this entry, on branch `hq-pakovani-meseci`. Not merged, not run by
the scheduler, nothing published.**

`tools/history_qualification.py` decides whether a source has a serious 30-day history: receipt
coverage of at least 0.90 over 30 complete UTC days (`research/HISTORY_QUALIFICATION_POLICY.json`).
Its reader, `receipts_for`, listed only the live `data/live/receipts/<sid>/*.json` files. Since
2026-10-12, `tools/seal_receipts.py` moves every closed month into `<month>.receipts.tar.gz` beside
those files. The gate therefore measured how much of the window had not been sealed yet. It did not
measure how much had been collected. 30-day coverage rose by about 0.032 a day and fell back to about
0.1 after each seal (median 0.824 on 30 November, 0.123 on 4 December). In 82 daily reports since
2026-09-11, no source passed on any day, 0 of 39 every time.

Consequence: every consumer of `tools/baseline.py` had no usual since the gate was raised to 30 days
on 2026-09-12 (`1cb53d6f7`). `l5_graph.py` produced no place–place connection in 105 periods.
`organ_mind.py` handed the minds "our record cannot yet say what is usual" in 7,632 digests and the
usual in none after 2026-09-12T22:54Z. That fact also says the record "has 0 days", while it holds
about 100.

The fix, policy v2: receipts are read from the live window **and** from the sealed packs that reach
the earliest window start. A pack counts only after its sha256 and every member hash match its
manifest (`seal_receipts.read_pack_members`). A pack that cannot prove itself makes the source
ineligible and is named in the report's new `receipt_inputs`. It is never skipped in silence. Policy
v1 is now refused by name; its sha256 is recorded in v2 `supersedes`.

Dry run on the live record, complete day 2026-12-21, writing nothing: **33 of 39 sources pass instead
of 0**, coverage about 0.67 → about 0.96. The six that still fail fail for real: S207 at 0.74 (gaps),
and S231, S232, S31, S81 and S82, which are too new. Row checks were taken from that day's live
report (row code unchanged). Test: `research/test_history_qualification.py` 10/10. The new
sealed-month test seals November with the real sealing tool inside the window and fails on the old
code with `3 != 30`.

### Honest verdict

This repairs the meter, not the usual. A source that passes still needs, per station and hour,
values from 30 distinct days out of the last 31 and n ≥ 20 (`baseline.BUCKET_MIN_DAYS`, `MAX_DAYS`).
That second gate has never been tested on the live record and may leave the usual partial and
flickering. The first scheduled build reads every pack in the window cold: 13 minutes in the dry
run, under disk contention, cached per pack afterwards. The history phase already timed out at
1,200 s in 6 of 388 December cycles. Report schema stays `beops-history-qualification/v1`, so
consumers are unchanged; meaning is pinned by `policy_sha256`. This entry would be falsified by a
sealed month whose pack verifies but whose receipts disagree with what the collector recorded live.

## C-099 — the rule for raw news feeds was about to erase a water utility's fault notices, and nothing else

**Written at the commit that carries this entry, on branch `zadrzavanje-v3-izuzece-s11`. Not merged,
not run by the scheduler, nothing erased. The policy it carries takes effect when the editor of
record merges it.**

### What happened

`research/RETENTION.json` v2, rule R2, deletes "raw captures of news feeds" after 90 days, for the
sources listed under R1. The reason it gives is that a raw feed may carry article summaries beyond
the headline archive.

S11 is on that list because it was the BVK press RSS. On 2026-09-17 it became the utility's page of
unplanned network faults and water tankers (C-091). The policy says it "is reviewed whenever a rule is
added or a source class changes". The file was last changed on 2026-09-12 and no review after C-091
is on record.

Measured on 2026-12-30:

- Of the 23 sources under R1, 22 are news collectors (`rss`, `city_listing`) and all 22 have
  `store_raw: false`. S11 is the only one that stores raw bytes, and it is not a news collector.
- `data/live/raw/S11` holds 1,585 captures: 880 in three sealed monthly packs and 705 loose December
  files. All 1,585 are the HTML faults page. None is an RSS response; the RSS phase stored none.
- So everything R2 could erase on this machine was street-level public-service notices, and nothing
  R2 was written for is held at all.
- The first erasure fell due on 2027-01-10 at 16:31:52 UTC: the September pack and its manifest,
  1,781,651 bytes. From that second the guard returns STOP on every pass ("retention due ... apply the
  current policy"). Nothing calls `apply_retention.py --apply`, `data/live/retention-ledger.jsonl`
  does not exist, and a STOP for retention hides any other STOP behind the same word.
- The raw pages of planned power outages (S12, S54) are stored the same way and were never under R2.
  The same kind of notice was kept indefinitely for electricity and erased after 90 days for water.

### Correction

Policy v3. R2 gains `except_sids`: a source of R1 that no longer reads a news feed is named there
with the date, the class, what happens to its bytes instead, and the reason. S11 is the one entry.
Its raw captures are kept indefinitely as local evidence, never published, and removed on the
publisher's request under R6. S11 stays in R1 for the 40 headline rows of its RSS phase. R1 and
R3-R6 are unchanged word for word.

`tools/apply_retention.py` neither plans nor deletes the raw files of an excepted source, prints one
line naming what it left alone (`outside R2 by exception`), and refuses an exception that has no
written reason, so the guard then reads UNKNOWN, not OK.

`research/test_retention.py` gains seven tests. Two of them hold the exception to its reason: the
same fixture without the exception falls due, and no source whose collector is a news parser may be
excepted. If S11 reads a news feed again while still excepted, the test fails.

The record of processing has Amendment 2 (`research/07-legal/BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md`),
which also writes down what C-079 left for "a later amendment": no raw news bytes are kept at all.

What the publisher says. The permission for S11 is 52 captures of `robots.txt` and response headers;
the `terms` field is empty in every row that has it. On 2026-12-30 the site was read from its
sitemap (`page-sitemap.xml`). `/terms-of-service/` and `/en/terms-of-service-2/` exist and say only
"Under construction". `/zastita-podataka-o-licnosti/` is the utility's notice about its own
customers' and employees' data. `/en/politika-privatnosti/` is the unmodified WordPress template.
The footer says "© Copyright - ЈКП БВК". No page sets a condition on downloading, reuse, or how long
the site's content may be kept.

Trial on an isolated copy of the real S11 tree (711 files, 20,069,765 bytes), clock moved with
`--now`, live tree untouched (same pack hashes, policy, tool and HEAD before and after):

| Clock (UTC) | v2, same tool | v3 |
|---|---|---|
| 2027-01-10 16:31:51 | ok | ok |
| 2027-01-10 16:31:52 | STOP, 2 raw | ok |
| 2027-01-31 | STOP, 4 raw | ok |
| 2027-03-03 | STOP, 54 raw | ok |
| 2027-04-15 | STOP, 711 raw | ok |
| 2027-12-30 | STOP, 711 raw | ok |

Under v3 the guard says "nothing held can fall due". `--apply` with the clock at 2027-12-30 deleted
nothing, changed none of 716 files and created no ledger.

### Honest verdict

This removes the only erasure the project was about to perform, so it must be read as a decision and
not as a repair. Three things are weaker than they look.

The reading of the publisher's site did not go through the Beops collector. It went through an
intermediary reader and one Wayback copy, on one day, and is not in the permission ledger. The
sitemap was read verbatim for its first 40,000 characters and from a summary for the rest. "No
conditions" means none were found on the pages named above.

The exception makes one case explicit and leaves the general gap open. `notice` and `planned_outage`
rows and the raw pages of S12 and S54 are kept because no rule erases them, not because a rule says
so. R4 covers rows whose kind is not `text`; these are `text`.

Whether Art. 6(2) of the Copyright Act covers a public utility at all is still "a reading a lawyer
should confirm" (E-003). That doubt is the same at 90 days and at 900.

Not changed here: the erasure ledger is still written only after every deletion, so an interrupted
`--apply` can delete a file and leave no entry. With nothing under R2 that path cannot run today.
It will the day a news collector stores raw bytes.

This entry would be falsified by a raw S11 capture that is a news feed, by a page of bvk.rs that
limits keeping, or by the guard returning STOP for retention after 2027-01-10 with v3 in force.

## C-100 — the record of processing said it was on the site and that every page carried the objection address; neither was true

**Written at the commit that carries this entry, on branch `evidencija-javnost-3012`. Not merged, not
run by the scheduler, nothing published. C-099 is on branch `zadrzavanje-v3-izuzece-s11`, also not
merged; the two do not depend on each other.**

### What happened

Section 7 of `research/07-legal/BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md` rests the Article 24 exception
on three statements: the safeguards are checkable in the code and the data, the notice is published
on the project's site and in the repository, and the objection address appears on every public page.
Sections 1 and 8 name one personal address for objections.

Measured on 2026-12-30 at 18:13 UTC, by fetching the live site and the public repository and
comparing each body with the local mirror of the published tree (public `main` at `e78bfce5cd`, the
same commit the remote reported):

- The notice is in the public repository (HTTP 200, byte-identical to the working copy). On the site
  its path returns 404, and no page under `/v2/` links to it. The site root only redirects to `/v2/`.
- `/v2/` carries no address at all. The Barič page carries `beops.povratne@gmail.com` 13 times and
  each of the four language versions of its map carries it once (the Serbian one fetched live, the
  other three read from the mirror). `tools/baric/objava.py` forbids personal addresses on those
  pages.
- Six pages of the pre-`/v2/` site are still served (HTTP 200, byte-identical to the mirror) and carry
  the earlier personal address: five in a footer line and one, `instrument.html`, 18 times, including
  the sentence that one message to that address stops the reading of a source within 24 hours. No
  page of the current site links to them, and none carries a robots meta tag.
- `research/RETENTION.json`, `tools/apply_retention.py` and `data/live/retention-ledger.jsonl` are not
  in the public tree (the first returns 404). The ledger does not exist locally either: nothing has
  been erased to date. `research/07-legal/BEOPS_PISMA_v3_2026-09-09.md` is not public.

So the document told a named person that the notice and the address were where a visitor would meet
them. A visitor to the site meets neither the notice nor the address the notice gives.

### Correction

Amendment 3 to the record of processing, in Serbian and English. The three sentences and the two
places that give the earlier address stay visible and carry a bracketed pointer, as Amendment 1 did.
The amendment says where the notice is and is not published, where an address does and does not
appear, names `beops.povratne@gmail.com` as the one address for questions, corrections and
objections, keeps objections sent to the earlier address valid, and says which parts of section 5 an
outside reader cannot check.

### Honest verdict

- This corrects the document, not the site. The site still has no link to the notice and no address
  on `/v2/`, and the six old pages with the earlier address are still served. Those are public
  changes and were not made here.
- Nothing in the code reads the `beops.povratne` mailbox. Naming it as the one address is only
  honest if a person reads it; that is the editor's to confirm before this is merged.
- Whether a notice that is public only in a repository satisfies Article 24 was not decided here.
- The live reading is one pass on one day. Search-engine copies of the old pages were not checked.

### The Barič guide, in a second commit

One sentence of the Barič guide (`tools/baric/presek.py`, "Šta je ovo i kako se čita") said the bar
under the title tells "when a person last read the sources". The bar itself only says "Provereno"
with a date and an hour. The editions are read and entered by the author or by an AI assistant on his
instruction, and the sentence now says so. It is a separate commit on the same branch, so the
amendment above can be taken without it. The built page under `v2/public/baric/` was not rebuilt
here; the Barič publication builds it from the committed main line, so the new sentence becomes
public at the first publication after a merge.

## C-101 — removing the author's personal Gmail address from all thirteen public files and joining the retention and notice branches

**Written at the commit that carries this entry, on branch `javnost-slaganje-3012`. Not merged, not
pushed to the public mirror, nothing published.**

### What happened

The live check recorded in C-100 found the author's personal Gmail address in thirteen tracked files
of the public mirror (`Beops-public`, 43 occurrences across 18 lines):

- six archived pre-`/v2/` pages under `docs/` still served on GitHub Pages (`ai-feed.html`,
  `kontekst.html`, `naslovi.html`, `obrasci.html` and `svedoci.html` twice each in a footer line;
  `instrument.html` eighteen times across Serbian, English, Chinese and German, including the
  sentence that one message stops the reading of a source within 24 hours);
- five design study templates under `research/05-design/studies/` (`ai-feed.html`, `kontekst.html`,
  `naslovi.html`, `obrasci.html`, `svedoci.html`, twice each);
- `research/07-legal/BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md` (four times, in sections 1 and 8, where
  Amendment 3 in C-100 had annotated the old address rather than removing it);
- one historical `User-Agent` quotation in `research/08-provenance/CORRECTIONS.md` (inside C-070;
  the live transport stopped sending any personal address earlier, verified by
  `research/test_honest_identity.py`).

Cleaning the source repository alone would not clean the live site or the public repository: the
scheduled V2 publisher (`tools/v2/publish_state.py`) owns only `docs/v2/` and refuses any mirror
change outside it, the six `docs/*.html` pages exist only in `Beops-public`, and the `research/`
files in `Beops-public` are static snapshots until explicitly synced. At the same time, the two
pending branches `zadrzavanje-v3-izuzece-s11` (C-099, Amendment 2) and `evidencija-javnost-3012`
(C-100, Amendment 3) both appended to the end of `BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md` and
`CORRECTIONS.md` and conflicted on merge.

### Correction

1. **Joined branch without conflict.** Branch `javnost-slaganje-3012` merges
   `zadrzavanje-v3-izuzece-s11` and `evidencija-javnost-3012` with Amendments 2 and 3 and entries
   C-099 and C-100 in order.
2. **Seven source files cleaned in `Beops`.** The five `research/05-design/studies/*.html` files and
   sections 1 and 8 of `BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md` now carry `beops.povratne@gmail.com`
   with a bracketed note that the earlier personal address was removed. The one quotation in C-070
   carries `<personal-address-removed-see-C-101>`, the single in-place redaction of an earlier entry,
   made solely to remove a personal contact string. No public-allowlisted file in the source tree
   carries the personal Gmail address.
3. **Deterministic staging tool for all thirteen public mirror files.** `tools/ocisti_javni_imejl.py`
   (following the `tools/arhiva_starih_strana.py` pattern) reads `HEAD` of `Beops-public` without
   modifying the mirror, replaces all 38 occurrences across the eleven HTML files with
   `beops.povratne@gmail.com`, stages the unified `BEOPS_EVIDENCIJA_OBRADE_2026-09-09.md` and
   `CORRECTIONS.md` ( rewriting any private-only markdown links by the same rule as
   `tools/validate_public_tree.py`), checks archive banners and required markers on
   `docs/instrument.html`, and writes a SHA-256 manifest into `--izlaz`.

### Honest verdict

- Nothing has been published yet: `Beops-public` and GitHub Pages still serve the thirteen uncleaned
  files until Semir approves merging this branch and applying the staged thirteen files to
  `Beops-public` under the shared publication locks.
- Replacing the address in the head commit removes it from live pages and current files on GitHub,
  not from earlier Git commits (`PUBLIC_ALLOWLIST.txt`), not from the canonical Git commit author
  metadata, and not from external search-engine or archive caches.
- On `docs/instrument.html`, replacing the personal Gmail with `beops.povratne@gmail.com` moves the
  24-hour publisher opt-out promise onto `beops.povratne@gmail.com`; honouring both that 24-hour
  promise and the 30-day ZZPL period still depends on a person reading or forwarding that mailbox.

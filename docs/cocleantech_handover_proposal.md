# AIRKEY → CoCleantech handover: findings and proposal

This documents what was found in `coapps-site/cocleantech` about accepting
AIRKEY Calculation Engine output, and proposes a realistic path forward.
Nothing here has been implemented on the CoCleantech side — that repo's own
governance explicitly requires sign-off first (see "Governance constraint"
below), and this document is written to make that sign-off decision easier.

## 1. There is no open upload intake today

CoCleantech has no public, anonymous, or generic "drop a zip here" endpoint.
Its own outstanding task list (`docs/genuine_remaing_actions.md`, item #26)
says, unresolved:

> "Obtain explicit authority and verify integrity before bringing any
> user-owned AIRKEY PWA archive into a target private-reference area; never
> deploy or transfer the proprietary originals."

Several other docs independently describe AIRKEY/Airkey-sourced data as
**"source evidence only"** that **"does not establish CoCleantech
applicability"** — i.e. CoCleantech's team has deliberately not treated
AIRKEY output as a trusted design input yet, anywhere in the platform.

## 2. What CoCleantech actually has, and why it doesn't just "accept files"

Two separate mechanisms exist, for two different lifecycle stages:

### a. Commissioning/handover Delivery API (`server/delivery_api.php` + `server/delivery_domain.php`)
This is **post-design** lifecycle data: requirements, supplier offers,
material receipts, installation records, inspections, test runs, EqLA
leakage tests, commissioning, handover. Its 20 record `kind`s (`requirement`,
`offer`, `receipt`, `installation`, `test_run`, `eqla_run`, `handover`, …)
are strictly typed and validated field-by-field — **none of them is a
design-calculation record**, and there is no generic/JSON kind. A raw file
can be attached to an existing record as evidence via `action=attach`
(multipart upload, tied to a `revision_id`, CSRF-protected, authenticated),
but that just stores the file — it isn't parsed or used as structured data.

### b. Design-calculation modules — each with its own bespoke API
AIRKEY's engines (airflow, duct network, particle/cleanroom, AHU, hydronic
fluid, structural) correspond conceptually to CoCleantech's own design
modules: Module 6 Hydronic Engineering (`hydronic_engineering_api.php`),
Advanced Systems (`advanced_systems_api.php`), Aeronics Room Network
(`aeronics_room_network_service.php`), Pass 1–3 spatial/room modules, and a
dedicated room structural analysis migration. **Each has its own schema and
save endpoint — there is no unified "design data" API to target.**

More importantly, these APIs enforce **hash-chained provenance, not just
field validation**. For example, `hydSavePublication()` in the Hydronic
Engineering API hard-stops with `SOURCE_STALE` unless the submitted payload
cites the *exact current* Module 6 Pass 2 system publication ID and hash —
a publication that only exists if the project went through CoCleantech's
own upstream calculation step first, inside CoCleantech. An AIRKEY export
has no such publication to cite. **This means the blocker isn't just "map
AIRKEY's JSON fields to CoCleantech's field names" — CoCleantech's
architecture doesn't currently have a concept of an externally-sourced
upstream publication at all.** Building one is a governance/architecture
decision on CoCleantech's side (consistent with item #26 requiring
"explicit authority"), not a mapping exercise.

## 3. Three realistic paths, in order of effort

### Path A — Evidence attachment (available today, zero CoCleantech changes)
Export the AIRKEY project-folder zip (per `docs/project-folder.md` in this
repo) and attach it to an existing CoCleantech delivery record via
`action=attach`. This requires an authenticated CoCleantech session, an
existing `revision_id`, and a `document_category`/`evidence_scope` — all
things a CoCleantech user would set up by hand in the UI. The data is
stored and retrievable, but inert: not parsed, not driving any calculation
or governance check. **This is the only path that needs no new engineering
on either side**, and is consistent with CoCleantech's current stance that
AIRKEY data is "evidence only."

### Path B — Manual re-entry through CoCleantech's own UI
An engineer re-keys AIRKEY's calculated results into the matching
CoCleantech module (e.g. duty/flow/head figures into the Hydronic
Engineering workspace) using CoCleantech's own calculation UI. This
naturally produces a CoCleantech-native, hash-chained publication with
correct provenance, because CoCleantech's own code computed it. Slow and
manual, but needs zero new code anywhere, and sidesteps the whole
provenance problem by never claiming to import AIRKEY's calculation itself
— only its inputs.

### Path C — A genuine external-source adapter (needs CoCleantech-side authority + engineering)
CoCleantech would need to deliberately decide to accept an
externally-produced calculation as a valid upstream source for a given
module — e.g. a new, explicitly-labeled "EXTERNAL_SOURCE" publication type
that records AIRKEY's JSON payload, its own origin/schemaVersion, and is
flagged in governance as not CoCleantech's own calculation (so it doesn't
silently inherit the trust level of a native publication). This is real
design/engineering work gated by item #26's "explicit authority" — it
should not be built speculatively.

**Illustrative only** (contingent on Path C being approved), a Service
Fluid → Hydronic Engineering field mapping, since that module's circuit
schema was inspected directly:

| AIRKEY Service Fluid (`serviceFluidNetwork` envelope) | CoCleantech hydronic circuit field |
|---|---|
| `duty_kW` | `duty_kw` |
| per-circuit computed flow (m³/h) | `design_flow_m3_h` |
| per-circuit computed head (kPa) | `design_head_kpa` |
| `pumpEfficiency_pct` → derived pump input power | `pump_input_kw` |
| `service` (fluid type selector) | `fluid_type` |
| `topology` (Non-R / R) | `circuit_type` (CLOSED/OPEN-equivalent, needs confirmation) |
| project name/location (shared envelope) | would need a new provenance field, e.g. `external_source`, `external_origin` |

This table is a starting point for whoever scopes Path C, not a commitment
that the mapping is complete or correct — CoCleantech's own validation
(`hydValidateCalculatedResult`, formula-ID assertions, server-side
recheck) was not fully reviewed and may impose additional requirements this
table doesn't capture.

## Recommendation

Given item #26 is explicitly unresolved and asks for authority to be
obtained first, the next step isn't more engineering — it's a decision from
whoever owns that CoCleantech governance item on which path (A, B, or a
scoped version of C) is wanted, before any adapter code is written on
either side.

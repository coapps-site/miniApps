# Project folder convention for handover

This describes how to assemble the JSON exports from the AIRKEY Calculation
Engines (and the RSA Structural Engine) into a single, self-describing
"project folder" — for handing data to another engineer, or for uploading to
a design-to-handover portal such as CoCleantech. There is no connector or
server integration for this yet: the mechanism is manual — export each
engine you used, collect the files in one folder, add the manifest below,
and zip it.

## 1. Declare one project name

Declare a project name once, either:

- at the launcher (`en/index.html`), in the **Project declaration** panel —
  opening any engine from the launcher then pre-fills that name, or
- directly inside each engine's own project name/location field.

The first time you run an engine's main calculation (or RSA's full
analysis) without a project name set, you'll be asked to declare one so
your exports are identifiable. You can always skip this and fill it in
later — nothing about the calculation itself depends on it.

## 2. Export each engine you used

Every engine's export (and its auto-save, triggered automatically when you
generate a report/run a calculation) wraps your inputs in the same shared
envelope:

```json
{
  "schema": "airkey-hvac-project",
  "schemaVersion": "1.0.0",
  "origin": "<human-readable engine name>",
  "project": { "name": "<project name>", "location": "<project location>" },
  "<engineKey>": { "...": "engine-specific data" }
}
```

`<engineKey>` is one of: `airFlow`, `airNetwork`, `serviceFluidNetwork`,
`ahuReport`, `particleModel`, `rsa`.

Filenames are project- and engine-specific, e.g.
`nigg-subsea-cable-factory-air-flow.json`, so exporting every engine into
the same folder never collides or silently overwrites another engine's
file. An auto-saved file additionally carries a version counter and an
ISO-8601 timestamp, e.g.
`nigg-subsea-cable-factory-air-flow-v3-2026-12-10T12-55-11-271Z.json`.

RSA Structural Engine is the one exception: it is per-room, not
per-project, so each room exports its own file,
`{project-slug}-rsa-{roomId}.json` (or `-rsa-complex-{roomId}.json` for the
Complex Arrangement variant). Give every room on the same job the same
project name so its files land in the same folder correctly.

## 3. Write a `project.json` manifest

Add one hand-written `project.json` to the folder, describing what's in it.
This is not generated automatically yet — write it yourself, following
[`project.example.json`](./project.example.json) in this folder as a
template:

```json
{
  "manifest": "airkey-project-manifest",
  "manifestVersion": "1.0.0",
  "project": { "name": "...", "client": "...", "location": "..." },
  "rooms": [
    { "id": "RM-101", "description": "ISO Class 7 Cleanroom Buffer Area" }
  ],
  "files": [
    { "engine": "particleModel", "path": "project-particle-model.json" },
    { "engine": "ahuReport", "path": "project-ahu-report.json" },
    { "engine": "rsa", "path": "project-rsa-RM-101.json" }
  ]
}
```

The `rooms` list and the `files` list only need to agree by string match on
room id/engine name — there's no enforced cross-file linking in this
version. That's intentionally left for a future connector-based workflow.

## 4. Zip the folder

Zip the folder containing:

- each engine's exported (or auto-saved) JSON file,
- the `project.json` manifest.

That zip is a self-contained, project-identified bundle. It can be:

- shared between engineers working on the same job from different
  locations or devices (each just needs the AIRKEY PWA open, no server
  required),
- handed off to another engineer to continue the work (they import each
  engine's JSON back into that engine with its **Import Data**/**Import**
  control),
- uploaded to a design-to-handover portal, once such an upload path exists.

## Notes for future connector work

This convention is deliberately simple (manual export, manual zip, manual
manifest) so it works today with zero new infrastructure. If/when a
connector is built to automate this (e.g. direct upload to a handover
portal), it should be able to consume exactly this folder structure: the
shared envelope already identifies each file's engine and project, and the
manifest already lists what the folder should contain.

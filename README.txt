AIRKEY Calculation Engines
Portable PWA collection | 4 December 2026

Android: extract the ZIP in My Files, then open the top-level index.html from the extracted folder in Chrome. The launcher embeds every engine for single-file access. Export your inputs before closing a local file when browser storage is unavailable. The launcher opens all five tools. The AHU Engineering Calculation Report includes separate indoor and outdoor options. Select the link at the top of that engine to switch.

Install on Android
Serve the extracted folder on an HTTPS site accessible to your device. Open its index.html in Chrome, wait for “Ready for offline use”, then use the browser menu to install or add the launcher to your home screen. Open a specific engine first to install that engine separately where your browser supports this.

Use locally on a computer
For a quick calculation, open the extracted index.html in a browser that permits local HTML and JavaScript. For installation, run the following command from the extracted folder using Python 3:
  python -m http.server 8765 --bind 127.0.0.1
Open http://localhost:8765/ in your browser. Keep that address and port for later sessions. The launcher caches all five engines, including both AHU options, on its first successful online visit.

Word reports
Set the design inputs and select Download Word report (.docx). The engine recalculates and creates an editable Word document locally. The AHU report includes its six unit schedules, charts and calculation appendices. Wide schedules continue in a second table with the first column repeated. PDF printing and existing data export controls are also available.

Project data
The package opens with the example data supplied by the original projects. Use each engine’s JSON export to retain your working inputs. Use its import command where available. Browser storage belongs to the address and browser profile you use.

Project folder for handover
Declare a project name once at the launcher, or inside any engine, so its exports are identifiable. Collect each engine's JSON export (including its auto-saved snapshots) into one folder with a hand-written project.json manifest, then zip the folder to share between engineers or hand off for design-to-handover review. See docs/project-folder.md and docs/project.example.json for the manifest format and a worked example.

Source editions
The five tools use the portable HTML editions included with their respective ChatGPT Sites projects. The Subsea Cable Particle Model uses its downloadable single-file interface. The suite includes corrections to the three network schedule refresh routines and the duct area and velocity display. The existing engineering scope and verification notes are included in each report.

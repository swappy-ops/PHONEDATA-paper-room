# PHONEDATA

`D:\phonme` presented as a paper archive with a dark evidence board and a printed orbital survey chart. Built 2026-12-25 from the archive on disk. No archive source files were edited.

This repository is the **canonical entry point** for the `D:\phonme` archive. The canonical full **COGNITION v5 document** lives separately at [PHONEDATA/cognition-v5](https://swappy-ops.github.io/PHONEDATA/cognition-v5/), and the quantitative portrait lives at [Kept / phonme-atlas](https://swappy-ops.github.io/phonme-atlas/). The `Obsidian` repository is a private vault and is not a public destination.

## Direction

The interface is a case-file reading room, not a dashboard. Warm paper surfaces, ink hairlines, Georgia titles, Segoe UI interface text, Consolas docket lines and Ink Free only on tape annotations. The evidence wall is the one dark physical room; Evidence orbits is a printed chart of four ink orbits. One ember accent marks seals, selection and the one key figure; there are no glows, colour washes or pill badges.

This direction came from an unslop pass after the first dark build read as generic AI dashboard styling. The earlier build was replaced structurally: header, objects, inspector, document table, timeline, catalogue and COGNITION v5 were all rebuilt around the paper archive idea.

## Open it

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/index.html`. Fonts are local system families. Deep links:

- `index.html#wall?focus=protest-voice`
- `index.html#wall?thread=T-01`
- `index.html#examine/ocr-protest`
- `index.html#timeline?cat=protest&span=protest`
- `index.html#catalogue?q=kasar&state=Transcribed`
- `cognition-v5/index.html`

## Public copy (GitHub Pages)

Live at https://swappy-ops.github.io/PHONEDATA-paper-room/ from the public repository `swappy-ops/PHONEDATA-paper-room`, branch `main`.

The raw archive files stay in `D:\phonme` and are not in the repository. On the `github.io` copy:

- A small "Exhibition copy" strip appears under the topbar.
- Source buttons open `source.html`, which shows the archive path a record points to and explains that the file is local only. `404.html` handles any missing path with the same explanation.
- The voice note audio control is replaced by a note; the opus recording is not served.
- All gallery, record sheet, timeline, catalogue, search and COGNITION chart views work unchanged.

Add `?mirror=1` to a local URL (for example `index.html?mirror=1#wall?focus=protest-voice`) to preview the public-copy behaviour. The local server remains the full build with real source files and audio.

## Files added

- `index.html` · paper topbar, four hash-routed environments, record sheet, search and keys dialogs.
- `assets/phonme.css` · paper archive system, evidence wall object rendering, responsive rules, reduced-motion rules.
- `assets/app.js` · board camera, physical object renderer, typed threads, record sheet, examination table, timeline, catalogue, search, dialogs, router.
- `assets/data.js` · generated from real archive files by `tools/build-data.mjs`. Do not hand-edit.
- `assets/thumbs/` · optimised photos, poster and real captured previews of HTML artefacts. No image model was used.
- `cognition-v5/index.html`, `cognition-v5/cognition.css`, `cognition-v5/cognition.js` · Evidence orbits survey chart. The path is kept for deep-link compatibility; it is no longer a second COGNITION v5 build and links to the canonical document in PHONEDATA.
- `tools/build-data.mjs` · deterministic data generator. Run `node tools/build-data.mjs` to rebuild `assets/data.js`.
- `PHONEDATA.md` · this note.
- `source.html`, `404.html` · public-copy notice pages for source files and missing paths.

## What is real and what is new

- All 21 wall records map to existing files or folders. Every source path, thumbnail and document original was tested and exists.
- Source files read at build time include the voice transcript, OCR TSV row, protest dossier and Niharika analysis. File sizes come from disk.
- Counts and dates come from `README.md`, `00-INDEX/nihari-analysis/ANALYSIS.md`, `00-INDEX/nihari-sep-dec/`, the protest dossier, `03-PROJECTS/life-timeline/data.js`, the Zoha export and the files themselves.
- No existing gallery or orbital chart was found in the archive or nearby folders. COGNITION v4 (`03-PROJECTS/cognition/Download/swapnil_COGNITION_v4.html`, modified 15 May 2026) is the only COGNITION source on disk. Evidence orbits is a chart shaped by v4's vocabulary (orbits, telemetry, ticker, seven state names); its Counts panel states this. The full COGNITION v5 document is hosted in the PHONEDATA repository, separately from this evidence room.
- Two links are marked unverified analyst observations, never findings: COGNITION v4 to Life Timeline and Protest OCR set to Police as Performers. The two unverified wall threads are COGNITION v4 to Life Timeline and XD poster to Niharika export (same calendar day, no stated link).

## Counts

- Records: 21 = 7 build records, 4 index cards, 2 photographs, 2 documents, 2 folders, 1 poster, 1 voice note, 1 vault note, 1 chat export.
- Transcription states used: Unprocessed, In progress, Transcribed, Needs verification. `Reviewed` stays in the five-state vocabulary and catalogue filter with count 0 because no featured record has a recorded human review.
- Threads: 20 = 15 documented, 3 same series, 2 unverified.
- Timeline: 32 dated records, 3 undated. Named spans: 9. The Niharika bar and notes show the real 3 Sep to 11 Oct 2026 export gap.
- Evidence orbits chart: 20 nodes, 19 links = 17 documented, 2 unverified. Telemetry figures: Niharika is 59% of indexed messages (62,344 of 105,685); 17 of 19 links documented; 207 of 302 days active in the transfer export.

## Verification

Checked in Chromium (Playwright) at 1440 x 900, 1024 x 768 and 390 x 844 touch. Latest full run: 78 checks passed; three initial flags were test-script artefacts and were confirmed by focused re-test: drag pan works when starting on empty board space, the `#wall?focus=cognition-v4` deep link opens COGNITION v4 at 92% with a record sheet, and the topbar test counted text nodes inside links rather than visible labels.

- Source files: all 21 source links resolve over HTTP; all thumbnails and document originals exist.
- Wall: 21 objects, 20 threads; no overlaps or off-screen objects at fit; wheel zoom, fit, drag pan, minimap click, exposed thread click, thread index, filter toggles, keyboard Enter and `]`, Escape focus return.
- Record sheet: opens from wall, thread endpoints, timeline, catalogue and search; focus goes to the sheet; Escape restores focus.
- Search and keys dialogs: open from buttons and `Ctrl+K`/`/`; ArrowDown and Enter open results; Escape closes from inside the input; backdrop click closes.
- Document examination: voice transcript has 3 annotations, OCR 4, dossier 3, analysis 2; table renders in a scrollable wrapper; voice note plays in Chromium.
- Timeline: dated, undated and span counts hold; span and category filters combine; deep link restores both; approximate label is not duplicated.
- Catalogue: deep link restores query and state; row opens record sheet; filter reset returns 21 rows; sort works.
- Evidence orbits: 20 nodes and 19 links; default orbit motion; pause; no visible label overlaps at rest; selected label visible and correct; relation and link clicks; arrow cycling; ring filter; zoom and reset. The old canvas, starfield and glow layers are gone.
- Reduced motion: wall zoom snaps, orbits start paused and static, ticker animation is disabled; user-requested orbit resume still works.
- Mobile: all five topbar links fit; no page overflow on any view; record and counts sheets open and close; catalogue table fits without sideways scroll.
- DOM audits per view: no duplicate IDs, unnamed visible buttons, unlabelled inputs or images without `alt`.
- No em dash or emoji characters in shipped HTML, CSS, JS or generated data.

Known limits:

- Not tested in Firefox, Safari, real phones or screen readers.
- The wall opens as a full-board overview on a phone (about 20% at fit); tap a pin or use plus to inspect. The catalogue is the dense text route on small screens.
- A few wall threads pass behind objects at fit; all 20 remain readable through Thread index and each record's Relationships list.
- The board does not re-verify every claim inside archive notes; derived text reports what its source says.

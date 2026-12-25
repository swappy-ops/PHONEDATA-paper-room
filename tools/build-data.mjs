// Generates assets/data.js from real files in D:\phonme.
// Run: node tools/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'D:/phonme';
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const stat = rel => fs.statSync(path.join(ROOT, rel));
const clean = s => s.replace(/\u2014/g, ' - ').replace(/[\u{1F300}-\u{1FAFF}]/gu, '');
const href = rel => rel.split('/').map(encodeURIComponent).join('/');
const listCount = rel => fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).filter(d => d.isFile()).length;
const extCounts = rel => {
  const out = {};
  for (const d of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    if (!d.isFile()) continue;
    const e = path.extname(d.name).toLowerCase();
    out[e] = (out[e] || 0) + 1;
  }
  return out;
};
const src = (rel, extra = {}) => ({ path: rel.replace(/\//g, '\\'), href: href(rel), bytes: stat(rel).size, ...extra });

const zohaExt = extCounts('02-ZOHA-CLUB/zoha');
const zohaFiles = listCount('02-ZOHA-CLUB/zoha');
const nihariStagedFiles = listCount('00-INDEX/nihari-analysis');

// ---------------------------------------------------------------- objects
const objects = [
  {
    id: 'protest-leg', code: 'E-01', kind: 'photo', title: 'Bandaged leg, evening of 20 July', short: 'Bandaged leg',
    date: '2026-07-20', dateNote: 'File timestamp 19:30:43, 20 Jul 2026',
    summary: 'Camera photo of a gauze-wrapped lower leg taken after the Sansad Marg march. The protest dossier names this file as one of two injury photos on the phone. The caption below is archival description, not a transcription of the image.',
    source: src('06-MEDIA/DCIM/Camera/IMG_20260720_193041455.jpg'), thumb: 'assets/thumbs/protest-leg.jpg',
    status: 'Unprocessed', statusNote: 'Image file only. No OCR row exists for this photo.',
    face: ['Camera capture', '20 Jul 2026, 19:30'],
    facts: [['Captured', '20 Jul 2026, 19:30:43 (filename)'], ['Dimensions', '4096 x 3072'], ['Dossier', 'Named in The Protest - Sansad Marg, 20 July 2026'], ['OCR', 'No text row in either OCR TSV']],
    tags: ['protest', 'injury', 'photo', 'sansad-marg'], wall: { x: 48, y: 88, w: 216, rot: -2.6, z: 4, pin: [0.48, 0.06] }
  },
  {
    id: 'protest-toes', code: 'E-02', kind: 'photo', title: 'Bandaged toes, dark frame', short: 'Bandaged toes',
    date: '2026-07-20', dateNote: 'File timestamp 19:42:43, 20 Jul 2026',
    summary: 'Second camera photo named by the protest dossier under physical evidence on the phone. It shows bandaged toes against a dark background. The dossier records the time as 19:42 and describes blood; the image is the primary record.',
    source: src('06-MEDIA/DCIM/Camera/IMG_20260720_194243674.jpg'), thumb: 'assets/thumbs/protest-toes.jpg',
    status: 'Unprocessed', statusNote: 'Image file only. No OCR row exists for this photo.',
    face: ['Camera capture', '20 Jul 2026, 19:42'],
    facts: [['Captured', '20 Jul 2026, 19:42:43 (filename)'], ['Dimensions', '4096 x 3072'], ['Dossier', 'Listed with the 19:30 leg photo'], ['OCR', 'No text row in either OCR TSV']],
    tags: ['protest', 'injury', 'photo', 'sansad-marg'], wall: { x: 288, y: 70, w: 212, rot: 2.2, z: 5, pin: [0.52, 0.06] }
  },
  {
    id: 'protest-voice', code: 'E-03', kind: 'voice', title: 'Voice note: "I reached Sansad Marg at the very beginning"', short: 'PTT-20260720-WA0013',
    date: '2026-07-20', dateNote: 'Filename date 20 Jul 2026; opus and TurboScribe text in voice-memos/Download',
    summary: 'Four-minute WhatsApp voice note to an unnamed recipient, closing with "are you okay?". TurboScribe transcript runs 4,572 characters. The vault dossier flags several mishearings, including names and "rapid action dogs", and treats names other than the poster\'s as unverified.',
    source: src('06-MEDIA/voice-memos/Download/PTT-20260720-WA0013.opus', { transcript: '06-MEDIA\\voice-memos\\Download\\PTT-20260720-WA0013.txt', transcriptHref: href('06-MEDIA/voice-memos/Download/PTT-20260720-WA0013.txt') }),
    status: 'Needs verification', statusNote: 'Machine transcript by TurboScribe. Dossier records obvious mishearings and unverified names.',
    annotation: 'own account', examine: 'voice-protest', face: ['AUDIO / OPUS', '4 min monologue'],
    facts: [['Audio', '735,349 bytes, opus'], ['Duration', '4 min monologue (dossier)'], ['Transcript', '4,572 chars, TurboScribe machine output'], ['Recipient', 'Not named in the file'], ['Dossier caveat', 'Mishearings in names and "rapid action dogs"']],
    tags: ['protest', 'voice', 'own-account', 'sansad-marg'], wall: { x: 524, y: 86, w: 236, rot: -1.4, z: 6, pin: [0.5, 0.08] }
  },
  {
    id: 'protest-note', code: 'E-04', kind: 'note', title: 'The Protest - Sansad Marg, 20 July 2026', short: 'Vault dossier',
    date: '2026-07-20', dateNote: 'Event date; the note is marked derived: true and was compiled from phone sources',
    summary: 'Vault dossier that assembles the voice note, OCR TSVs, injury photos and protocol page. It separates own account from observed screenshots, records gaps, and flags machine-transcript mishearings.',
    source: src('Documents/SWAPPY/SWAPPY/05 EXPERIENCES/The Protest - Sansad Marg, 20 July 2026.md'),
    status: 'Transcribed', statusNote: 'Native Markdown. Frontmatter marks the note as derived: true.', examine: 'protest-dossier',
    face: ['Vault dossier', 'derived: true', '4 listed sources'],
    facts: [['Frontmatter', 'type: experience; derived: true'], ['Sources listed', 'PTT-20260720-WA0013.txt, 2 OCR TSVs, protocol HTML'], ['Own account', 'Summarised from the 4 min voice note'], ['Counter-claims', 'Recorded as observed screenshots, not verified facts']],
    tags: ['protest', 'dossier', 'vault', 'sansad-marg'], wall: { x: 786, y: 58, w: 224, rot: 1.6, z: 4, pin: [0.5, 0.06] }
  },
  {
    id: 'protest-protocol', code: 'E-05', kind: 'software', title: 'Police as Performers', short: 'Field protocol v2',
    date: null, dateNote: 'No reliable date in the archive. The vault note has no date field; the folder holds the 25 Dec 2026 copy.',
    summary: 'Single-file interactive field protocol for comparing police behaviour against the institutional framework: five hypotheses, a null hypothesis, three evidence layers, a six-step episode unit, interview banks and a coding sheet. Vault status: "protocol complete; fieldwork not evidenced".',
    source: src('03-PROJECTS/protest-sansad-marg/Police as Performers.html'), thumb: 'assets/thumbs/protest-protocol.jpg',
    status: 'Transcribed', statusNote: 'Native HTML text. No fieldwork output exists in the dump as of 25 Dec 2026.',
    annotation: 'no fieldwork yet', face: ['Field protocol v2', 'single HTML file'],
    facts: [['File', '51,918 bytes, single HTML'], ['Thesis', 'Whether behaviour changes with visibility, identity, command, unit and interaction'], ['Evidence layers', 'Observed / explained / reported kept apart'], ['Fieldwork', 'Not evidenced (vault note, 25 Dec 2026)']],
    tags: ['protest', 'protocol', 'research', 'sansad-marg'], wall: { x: 1036, y: 62, w: 228, rot: -2, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'protest-ocr', code: 'E-06', kind: 'card', title: 'OCR capture of 19 to 21 July images', short: 'ocr-jul19-21.tsv',
    date: '2026-07-21', dateNote: 'Covers images dated 19 to 21 Jul 2026; TSV produced during archive processing',
    summary: 'Windows OCR (en-US) output for 43 images from 19 to 21 Jul 2026; 35 rows contain text. It includes posters, Instagram screenshots, captions and the Delhi Police statement screenshot. Raw OCR is noisy and is not a verified transcription.',
    source: src('00-INDEX/ocr-jul19-21.tsv'), status: 'Needs verification', statusNote: 'Windows OCR output; character noise and misreads are visible in the text.', examine: 'ocr-protest',
    face: ['OCR capture', '43 images · 35 with text', 'Windows OCR, en-US'],
    facts: [['Rows', '43 image paths'], ['With text', '35 rows'], ['Companion', 'ocr-jul20-edit-fullres.tsv: 77 edit-video frames'], ['Engine', 'Windows OCR, en-US (dossier)'], ['Feeds', 'protests dossier OCR artefacts section']],
    tags: ['protest', 'ocr', 'index', 'sansad-marg'], wall: { x: 1290, y: 64, w: 192, rot: 2.4, z: 4, pin: [0.5, 0.07] }
  },
  {
    id: 'zoha-club', code: 'E-07', kind: 'folder', title: 'Zoha club export', short: 'Chat, poster, reports, audio',
    date: '2026-08-06', dateNote: 'Chat span 17 Feb to 6 Aug 2026 (Life Timeline); folder copied 25 Dec 2026',
    summary: 'Folder holding the Experience Design Club thread: WhatsApp chat, Furnifolio poster, two report briefs, a draft, voice notes, stickers and video. The poster was shared at 4:00 pm on 17 Feb 2026 with the message "students coordinators dekho".',
    source: src('02-ZOHA-CLUB/zoha/'), status: 'Unprocessed', statusNote: 'Chat text is native. Audio, images and documents in the folder have no transcript in the dump.',
    annotation: `${extCounts('02-ZOHA-CLUB/zoha')['.opus'] || 0} voice notes`, face: [`${zohaFiles} files in folder`, '378 messages', '17 Feb to 6 Aug 2026'],
    facts: [['Messages', '378 (Zoha club chat, 17 Feb to 6 Aug 2026)'], ['Folder scan', `${zohaFiles} files: ${zohaExt['.jpg']} jpg, ${zohaExt['.opus']} opus, ${zohaExt['.docx']} docx, ${zohaExt['.txt']} txt, ${zohaExt['.webp']} webp, ${zohaExt['.mp4']} mp4`], ['First item', 'IMG-20260217-WA0014.jpg shared 17 Feb 2026, 4:00 pm'], ['Chat file', 'WhatsApp Chat with Zoha.txt, 32,794 bytes']],
    tags: ['xd-club', 'zoha', 'chat', 'folder'], wall: { x: 1512, y: 92, w: 200, rot: -1.6, z: 3, pin: [0.5, 0.07] }
  },
  {
    id: 'xd-poster', code: 'E-08', kind: 'poster', title: 'Furnifolio - The Live Model Challenge', short: 'XD Club poster',
    date: '2026-02-17', dateNote: 'Shared in the Zoha chat 17 Feb 2026, 4:00 pm; event date printed on the poster: 19 Feb 2026',
    summary: 'Poster for Experience Design Club at Amity School of Design, shared two days before the event. Printed details: event date 19 Feb 2026, 12 pm onwards, LG 13 / K 1 Block lower ground, no registration fee, coordinators Bhumii Kalra and Tuhina Saxena.',
    source: src('02-ZOHA-CLUB/zoha/IMG-20260217-WA0014.jpg'), thumb: 'assets/thumbs/xd-poster.jpg',
    status: 'Unprocessed', statusNote: 'Image only. No OCR row exists for this poster in ocr-jul19-21.tsv.',
    face: ['Experience Design Club', '19 Feb 2026'],
    facts: [['Shared', '17 Feb 2026, 4:00 pm (Zoha chat export)'], ['Event date', '19 Feb 2026 (poster)'], ['Venue', 'LG 13 / K 1 Block, lower ground'], ['Coordinators', 'Bhumii Kalra, Tuhina Saxena'], ['Attendance', 'No attendance record found in the dump']],
    tags: ['xd-club', 'zoha', 'poster', 'event'], wall: { x: 56, y: 356, w: 178, rot: -2.2, z: 4, pin: [0.5, 0.05] }
  },
  {
    id: 'classmate-db', code: 'E-09', kind: 'document', title: 'Classmate project database v2', short: '101 verified projects',
    date: '2026-08-30', dateNote: 'Compiled 30 Aug 2026 per Niharika analysis',
    summary: 'Exhaustive public-crawl database of classmate projects, staged with the Niharika analysis. The report records 101 verified projects, 9 live portfolio surfaces and a 13-person UX cohort; its stated purpose is "Placement Cell".',
    source: src('00-INDEX/nihari-analysis/classmate-project-database.md'),
    status: 'Transcribed', statusNote: 'Native Markdown, 52,478 bytes. Counts are the report\'s own and were not re-verified for this board.',
    face: ['Database v2', 'compiled 30 Aug 2026', '101 projects / 9 live'],
    facts: [['File', '52,478 bytes, Markdown'], ['Compiled', '30 Aug 2026 (analysis)'], ['Report counts', '101 verified projects, 9 live portfolio surfaces, 13-person UX cohort'], ['Purpose tag', 'Placement Cell (analysis)']],
    tags: ['nihari', 'placement', 'document', 'database'], wall: { x: 268, y: 386, w: 210, rot: 1.4, z: 4, pin: [0.5, 0.06] }
  },
  {
    id: 'nihari-analysis', code: 'E-10', kind: 'document', title: 'Niharika export: deep analysis', short: 'ANALYSIS.md',
    date: '2026-12-25', dateNote: 'Header: staged copy analysis, 2026-12-25',
    summary: 'Derived report over the chat export and staged documents: project dossiers from mehek to ProjSkep, dated work-log highlights, relationship notes and a transfer-export addendum. Its Limitations section states PDF and docx bodies are unextracted.',
    source: src('00-INDEX/nihari-analysis/ANALYSIS.md'),
    status: 'Transcribed', statusNote: 'Native Markdown, derived analysis. Not primary evidence; PDF and docx bodies unextracted per its Limitations.', examine: 'nihari-analysis',
    face: ['Derived analysis', '8 project dossiers', 'transfer addendum'],
    facts: [['Header', 'Staged copy analysis, 25 Dec 2026'], ['Staged copy basis', 'Old export (35,951 lines) plus 52 staged docs'], ['Projects', '8 dossiers: mehek, ridge-bell, guest portal, stars & pines, digidhaara, classmate DB, portfolio_obervatory, ProjSkep'], ['Transfer addendum', 'Denser export: 66,591 msgs, 207 active days, 17 Feb to 15 Dec 2026'], ['Limitation', 'PDF and docx bodies unextracted']],
    tags: ['nihari', 'analysis', 'document', 'chat'], wall: { x: 504, y: 378, w: 210, rot: -1.2, z: 4, pin: [0.5, 0.06] }
  },
  {
    id: 'nihari-chat', code: 'E-11', kind: 'chat', title: 'Niharika transfer export', short: '66,591 messages',
    date: '2026-12-25', dateNote: 'Transfer added 25 Dec 2026; messages run 17 Feb to 15 Dec 2026',
    summary: 'Denser second export covering 17 Feb to 15 Dec 2026: 66,591 messages over 207 active days with 24-hour timestamps. It overlaps the first export from Feb to Sep and 1 to 15 Dec; the first export alone covers 16 to 25 Dec. Real remaining gap: 3 Sep to 11 Oct 2026.',
    source: src('00-INDEX/nihari-sep-dec/WhatsApp Chat with Nihari.txt'), annotation: 'gap 3 Sep to 11 Oct',
    status: 'Transcribed', statusNote: 'Native WhatsApp text export. Media rows are placeholders, not extracted media.',
    face: ['WHATSAPP / TRANSFER', '66,591 messages', '207 active days', '17 Feb to 15 Dec 2026'],
    facts: [['Messages', '66,591'], ['Active days', '207'], ['Span', '17 Feb to 15 Dec 2026, 24-hour timestamps'], ['Remaining gap', '3 Sep to 11 Oct 2026'], ['Companion zip', '05-PEOPLE-CHATS\\WhatsApp Chat with Nihari (full, transfer 2026-12-25).zip, 1,142,867 bytes'], ['First export', '30,045 msgs, covers 16 to 25 Dec 2026 alone']],
    tags: ['nihari', 'chat', 'export', 'gap'], wall: { x: 740, y: 356, w: 244, rot: 1.2, z: 5, pin: [0.5, 0.07] }
  },
  {
    id: 'nihari-staged', code: 'E-12', kind: 'folder', title: 'Staged Nihari documents', short: 'Builds, PDFs, drafts',
    date: '2026-12-25', dateNote: 'Staging date per ANALYSIS.md header (25 Dec 2026)',
    summary: 'Folder of files relayed in the Niharika chat: HTML builds, PDFs, docx drafts and resumes. The analysis refers to 52 staged documents; the folder now scans 54 files. PDF and docx bodies were not extracted when the report was written.',
    source: src('00-INDEX/nihari-analysis/'), status: 'In progress', statusNote: 'Derived text exists for HTML builds; PDF and docx bodies are unextracted per Limitations.',
    face: [`${nihariStagedFiles} files in folder`, 'HTML builds readable', 'PDF/docx bodies unextracted'],
    facts: [['Folder scan', `${nihariStagedFiles} files in 00-INDEX\\nihari-analysis`], ['Analysis wording', '52 staged docs in this folder'], ['Readable builds', 'mehek set, ridge-bell, guest portal, digidhaara, stars-and-pines, narrative_system'], ['Not extracted', 'PDF and docx bodies (Limitations)']],
    tags: ['nihari', 'folder', 'in-progress', 'documents'], wall: { x: 1268, y: 680, w: 204, rot: 1.4, z: 3, pin: [0.5, 0.07] }
  },
  {
    id: 'cognition-v4', code: 'E-13', kind: 'software', title: 'COGNITION v4', short: 'SSK / COGNITIVE ARCHITECTURE',
    date: '2026-05-15', dateNote: 'File modified 15 May 2026; page header reads MAY 2026',
    summary: 'Single-file cognitive architecture page: canvas environment, custom cursor, telemetry HUD, reading bar, seven-state vocabulary and eleven sections from hero to final. It is the only COGNITION source on disk. No v5 file was found in the archive.',
    source: src('03-PROJECTS/cognition/Download/swapnil_COGNITION_v4.html'), thumb: 'assets/thumbs/cognition-v4.jpg',
    status: 'Transcribed', statusNote: 'Native HTML, 2,292 lines. Contains no v5 orbital layer.',
    annotation: 'only source on disk', face: ['COGNITIVE ARCHITECTURE', 'v4 / 15 May 2026', '11 sections'],
    facts: [['File', '112,623 bytes, single HTML'], ['Modified', '15 May 2026'], ['Sections', '11: hero, core, timeline, poems, signals, profile, substances, reactor, cognition, journal, final'], ['State vocabulary', 'observer, fractured, reactor, oracle, archivist, dissolution, ascension'], ['v5 status', 'Not present in the archive']],
    tags: ['cognition', 'source', 'html', 'concept'], wall: { x: 1010, y: 356, w: 254, rot: -1.8, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'kasar-commons', code: 'E-14', kind: 'software', title: 'Kasar Commons', short: 'Residency roadmap page',
    date: '2026-06-14', dateNote: 'Life Timeline beat 2540: "Kasar Commons roadmap (field reportage)"',
    summary: 'Interactive Kasar Commons page with a Kasar Devi atlas and venue entries, built during the Kasar residency. The same Life Timeline beat marks the Commons roadmap paste on 14 Jun 2026; venue details are not re-verified for this board.',
    source: src('03-PROJECTS/kasar/Download/kasar-commons.html'), thumb: 'assets/thumbs/kasar-commons.jpg',
    status: 'Transcribed', statusNote: 'Native HTML. Venue and client facts in the page were not independently verified.',
    face: ['Kasar Devi atlas', 'roadmap artefact', '14 Jun 2026'],
    facts: [['File', '80,565 bytes, HTML'], ['Beat', '14 Jun 2026: Kasar Commons roadmap (field reportage)'], ['Folder', '03-PROJECTS\\kasar\\Download'], ['Residency span', '17 May to 28 Aug 2026 (Life Timeline)']],
    tags: ['kasar', 'build', 'html', 'atlas'], wall: { x: 542, y: 698, w: 222, rot: 1.8, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'stars-pines', code: 'E-15', kind: 'software', title: 'Stars and Pines v3', short: 'Kasar client final',
    date: '2026-06-05', dateNote: 'ANALYSIS work log: shipped 5 Jun 2026; Life Timeline beat 2531',
    summary: 'Cafe site for Amrit at Kasar Devi, built during the residency. The analysis lists repo swappy-ops/stars-pines and calls this the client final at 2,047 lines; the capture shows its "The ridge finds people" landing page.',
    source: src('00-INDEX/nihari-analysis/stars-and-pines-v3.html'), thumb: 'assets/thumbs/stars-pines.jpg',
    status: 'Transcribed', statusNote: 'Native HTML. Business details were not independently verified.',
    face: ['stars and pines', 'v3 / client final', '2,047 lines'],
    facts: [['File', '63,169 bytes, HTML'], ['Lines', '2,047 (analysis)'], ['Shipped', '5 Jun 2026 (analysis work log)'], ['Repo named', 'swappy-ops/stars-pines (analysis)']],
    tags: ['kasar', 'build', 'html', 'client'], wall: { x: 294, y: 674, w: 220, rot: -2, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'guest-portal', code: 'E-16', kind: 'software', title: 'Guest portal v3', short: 'Kasar client final',
    date: '2026-06-18', dateNote: 'ANALYSIS work log and Life Timeline beat 2544: 18 Jun 2026',
    summary: 'Guest ordering side of the Kasar Devi property stack. The analysis says Niharika live-QA\'d a burger order end-to-end and counts 2,768 lines. The capture shows the entrance screen.',
    source: src('00-INDEX/nihari-analysis/guest-portal-3.html'), thumb: 'assets/thumbs/guest-portal.jpg',
    status: 'Transcribed', statusNote: 'Native HTML. QA claim comes from ANALYSIS.md; chat transcript is not shown here.',
    face: ['guest portal', 'v3 / client final', '2,768 lines'],
    facts: [['File', '92,716 bytes, HTML'], ['Lines', '2,768 (analysis)'], ['Shipped', '18 Jun 2026'], ['QA', 'Niharika live-QA\'d a burger order end-to-end (analysis)']],
    tags: ['kasar', 'build', 'html', 'client'], wall: { x: 792, y: 672, w: 224, rot: 1.5, z: 6, pin: [0.5, 0.08] }
  },
  {
    id: 'ridge-bell', code: 'E-17', kind: 'software', title: 'Ridge Bell staff app', short: 'Staff order screen',
    date: '2026-06-18', dateNote: 'ANALYSIS work log lists ridge-bell staff app final on 18 Jun 2026',
    summary: 'Staff-side order screen for the Kasar Devi property stack, shipped alongside the guest portal. The analysis notes a two-person staff flow, a guest PIN and a free-tier backend; the capture shows its dark landing screen.',
    source: src('00-INDEX/nihari-analysis/ridge-bell-staff-app-3.html'), thumb: 'assets/thumbs/ridge-bell.jpg',
    status: 'Transcribed', statusNote: 'Native HTML. Staff-flow details come from ANALYSIS.md.',
    face: ['ridge-bell', 'staff app / v3', '2,278 lines'],
    facts: [['File', '70,039 bytes, HTML'], ['Lines', '2,278 (analysis)'], ['Final', '18 Jun 2026 (analysis)'], ['Flow', 'Two-person staff order screen (analysis)']],
    tags: ['kasar', 'build', 'html', 'client'], wall: { x: 1044, y: 706, w: 198, rot: -1.8, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'life-timeline', code: 'E-18', kind: 'software', title: 'Kept: a life in 38,469 artifacts', short: 'Life Timeline',
    date: '2026-12-25', dateNote: 'Built 25 Dec 2026; dataset generated 2026-12-25T03:03:27Z',
    summary: 'Sibling data portrait built from this dump: 38,469 dated artefacts, 105,685 chat messages, 9 named spans, 22 dated beats, 343 journal entries and 66 titled pieces. Its README lists 10,430 WhatsApp voice notes with transcripts growing separately.',
    source: src('03-PROJECTS/life-timeline/index.html'), thumb: 'assets/thumbs/life-timeline.jpg',
    status: 'Transcribed', statusNote: 'Native HTML. Index counts are its own and differ slightly from this board\'s file inventory.',
    face: ['LIFE TIMELINE', '38,469 dated artefacts', '105,685 messages'],
    facts: [['Built', '25 Dec 2026'], ['Dated artefacts', '38,469 = 16,759 files + 21,367 android + 343 journal'], ['Chat messages', '105,685'], ['Spans / beats', '9 named spans / 22 dated beats'], ['Voices', '10,430 WhatsApp voice notes listed (README)']],
    tags: ['archive', 'index', 'html', 'timeline'], wall: { x: 1290, y: 382, w: 236, rot: 2, z: 5, pin: [0.5, 0.08] }
  },
  {
    id: 'dupes', code: 'E-19', kind: 'card', title: 'Hash-verified duplicates', short: '99-DUPES',
    date: '2026-12-25', dateNote: 'Archive reorganisation date per README',
    summary: 'Redundant copies set aside by the reorganisation, matched by hash. README and folder inventory agree on 253 files at about 806.9 MB. The report sits in 00-INDEX; nothing was deleted.',
    source: src('00-INDEX/duplicates.csv'), status: 'Transcribed', statusNote: 'CSV manifest, native text. 253 files are kept under 99-DUPES.',
    face: ['99-DUPES', '253 files / 806.9 MB', 'hash-verified copies'],
    facts: [['Files', '253'], ['Size', '806.9 MB (folder inventory)'], ['Folder', '99-DUPES'], ['Report', '00-INDEX\\duplicates.csv, 323,862 bytes'], ['Cross-check', '00-INDEX\\duplicates-android-cross.csv present']],
    tags: ['archive', 'duplicates', 'manifest'], wall: { x: 1552, y: 374, w: 184, rot: -1.4, z: 4, pin: [0.5, 0.07] }
  },
  {
    id: 'android-backup', code: 'E-20', kind: 'card', title: 'Android WhatsApp copy', short: 'Where the record breaks',
    date: '2026-12-25', dateNote: 'Inventory date 25 Dec 2026 (README)',
    summary: 'Complete copy of the Android WhatsApp store per README: 25,779 files, 39.7 GB, WhatsApp only. Encrypted msgstore files need the phone key and the cloud backup is not extractable.',
    source: src('README.md', { related: 'Android\\' }), status: 'Unprocessed', statusNote: 'Encrypted backups are unreadable without the phone key; media inside has no transcript here.',
    annotation: 'needs phone key', face: ['Android copy', '25,779 files · 39.7 GB', 'msgstore*.crypt14'],
    facts: [['README', 'Complete Android copy: 25,779 files, 39.7 GB, WhatsApp only'], ['Folder scan', '23,259 files, 40,560 MB on disk (this inventory)'], ['Encrypted', 'msgstore*.crypt14 needs the phone key'], ['Cloud backup', 'Not extractable (README)']],
    tags: ['archive', 'android', 'gap', 'encrypted'], wall: { x: 60, y: 700, w: 206, rot: -1.5, z: 4, pin: [0.5, 0.07] }
  },
  {
    id: 'readme', code: 'E-21', kind: 'card', title: 'README: Phone Dump, Categorized', short: 'D:\\phonme\\README.md',
    date: '2026-12-25', dateNote: 'Archive reorganisation date: 25 Dec 2026',
    summary: 'Top-level README: reorganised 25 Dec 2026, bucket table, provenance in 00-INDEX, gap notes and encryption limits. It anchors the archive-level facts shown on this board.',
    source: src('README.md'), status: 'Transcribed', statusNote: 'Native Markdown, top-level README.',
    face: ['Case index', 'README.md', 'reorganised 25 Dec 2026', 'provenance in 00-INDEX'],
    facts: [['Reorganised', '25 Dec 2026'], ['Provenance', '00-INDEX: manifests, dry-run list, duplicate reports, move logs, analysis'], ['Nihari transfer', '66,591 messages, 17 Feb to 15 Dec 2026, gap 3 Sep to 11 Oct'], ['OCR outputs', 'ocr-jul19-21.tsv (43 images), ocr-jul20-edit-fullres.tsv (77 frames)'], ['File', '4,723 bytes; 14 table rows']],
    tags: ['archive', 'readme', 'provenance'], wall: { x: 1500, y: 664, w: 206, rot: 1.7, z: 4, pin: [0.5, 0.07] }
  }
];

// ---------------------------------------------------------------- relationships
const REL = [
  // protest cluster, documented through the vault dossier
  ['protest-leg', 'protest-note', 'documented', 'Named as evidence in the dossier', 'The vault dossier lists IMG_20260720_193041455.jpg under "Physical evidence on the phone" with the 19:30 timestamp.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-toes', 'protest-note', 'documented', 'Named as evidence in the dossier', 'The vault dossier lists IMG_20260720_194243674.jpg at 19:42 under "Physical evidence on the phone".', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-voice', 'protest-note', 'documented', 'Dossier transcribes and caveats the voice note', 'The dossier summarises PTT-20260720-WA0013.opus, then flags machine mishearings and unverified names in Gaps.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-protocol', 'protest-note', 'documented', 'Listed under research turned into project', 'The dossier describes Police as Performers field protocol v2, its five hypotheses and its three evidence layers.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-ocr', 'protest-note', 'documented', 'OCR output cited in dossier', 'The dossier OCR artefacts section names 00-INDEX\\ocr-jul19-21.tsv: 43 images from 19 to 21 Jul 2026, Windows OCR en-US.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  // nihari cluster
  ['nihari-chat', 'nihari-analysis', 'documented', 'Analysis was built from this export', 'ANALYSIS.md header: source is WhatsApp Chat with Nihari.txt plus 52 staged documents in the same folder.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['nihari-analysis', 'nihari-staged', 'documented', 'Staged documents analysed here', 'ANALYSIS.md header counts 52 staged docs in this folder; its Limitations section states PDF and docx bodies are unextracted.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['nihari-chat', 'nihari-staged', 'documented', 'One source set: chat and relayed files', 'ANALYSIS.md treats the chat export and staged documents as a single source set; transfer addendum lists the shippable HTML builds relayed in chat.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['nihari-analysis', 'classmate-db', 'documented', 'Dossier lists the database', 'The project dossiers table includes classmate database v2 and dates compilation to 30 Aug 2026.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['guest-portal', 'nihari-chat', 'documented', 'Niharika live-QA\'d the guest portal', 'ANALYSIS.md work log: guest portal v3 shipped 18 Jun 2026; Niharika live-QA\'d a burger order end-to-end.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  // zoha / xd
  ['xd-poster', 'zoha-club', 'documented', 'Contained in the Zoha club export', 'The poster sits at 02-ZOHA-CLUB\\zoha\\IMG-20260217-WA0014.jpg and appears in the chat at 17 Feb 2026, 4:00 pm.', '02-ZOHA-CLUB\\zoha\\WhatsApp Chat with Zoha.txt'],
  // readme hub
  ['life-timeline', 'readme', 'documented', 'Built from this dump', 'life-timeline README line 1: "Interactive data portrait of D:\\phonme, built 2026-12-25". The top-level README records the reorganisation.', '03-PROJECTS\\life-timeline\\README.md'],
  ['dupes', 'readme', 'documented', 'README records hash-verified duplicates', 'README and folder inventory agree on 253 hash-verified redundant files in 99-DUPES, about 806.9 MB.', 'README.md'],
  ['android-backup', 'readme', 'documented', 'README records the Android copy and limits', 'README: complete Android copy, 25,779 files, 39.7 GB, WhatsApp only; msgstore*.crypt14 needs the phone key; cloud backup not extractable.', 'README.md'],
  // index cross-links
  ['life-timeline', 'nihari-chat', 'documented', 'Index includes this export', 'Life Timeline data.js totals Niharika at 62,344 messages over the two exports and records the gap at days 2621 to 2659.', '03-PROJECTS\\life-timeline\\data.js'],
  // kasar build chain, series
  ['stars-pines', 'kasar-commons', 'series', 'Same Kasar Devi build run', 'Both belong to the Kasar residency work log: ANALYSIS places stars-pines shipping on 5 Jun 2026; Life Timeline places the Kasar Commons roadmap at 14 Jun 2026.', '00-INDEX\\nihari-analysis\\ANALYSIS.md; 03-PROJECTS\\life-timeline\\data.js'],
  ['kasar-commons', 'guest-portal', 'series', 'Roadmap and portal in one residency window', 'Kasar Commons roadmap (14 Jun 2026) and guest portal v3 (18 Jun 2026) fall days apart in the same Kasar residency (17 May to 28 Aug 2026).', '03-PROJECTS\\life-timeline\\data.js'],
  ['guest-portal', 'ridge-bell', 'series', 'Staff and guest sides of one stack', 'ANALYSIS.md: ridge-bell staff app and guest portal for a two-person Kasar Devi property team; both list 18 Jun 2026 as final.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  // inferred
  ['cognition-v4', 'life-timeline', 'inferred', 'Unverified parallel: two personal archive surfaces', 'Both are single-surface personal archive interfaces stored in the same dump. No source on disk records COGNITION v4 as an input to Life Timeline. Analyst observation only; treat as unverified.', 'No citation found. Analyst note, 25 Dec 2026.'],
  ['xd-poster', 'nihari-chat', 'inferred', 'Same calendar day, no stated link', 'The Furnifolio poster was shared on 17 Feb 2026 and the first Niharika message in the index is dated 17 Feb 2026. No source connects these events; the thread marks a coincidence only.', 'No citation found. Life Timeline beat 2423 and Zoha chat export.']
];
const relationships = REL.map(([from, to, type, label, why, evidence], i) => ({ id: `T-${String(i + 1).padStart(2, '0')}`, from, to, type, label, why, evidence }));

// ---------------------------------------------------------------- documents for examination
const voiceText = clean(read('06-MEDIA/voice-memos/Download/PTT-20260720-WA0013.txt'));
const ocrRows = read('00-INDEX/ocr-jul19-21.tsv').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
const ocrHit = ocrRows.find(r => r[0] && r[0].includes('IMG_20260720_164410_592.webp'));
const ocrText = clean(ocrHit ? ocrHit[2] : '');
const dossierMd = clean(read('Documents/SWAPPY/SWAPPY/05 EXPERIENCES/The Protest - Sansad Marg, 20 July 2026.md'));
const analysisMd = clean(read('00-INDEX/nihari-analysis/ANALYSIS.md'));

const documents = [
  {
    id: 'voice-protest', objectId: 'protest-voice', title: 'PTT-20260720-WA0013', kind: 'audio', typeLabel: 'Voice note + machine transcript',
    status: 'Needs verification', statusNote: 'Machine transcript by TurboScribe. Dossier: several obvious mishearings; treat names other than the poster\'s as unverified.',
    original: {
      kind: 'audio', src: href('06-MEDIA/voice-memos/Download/PTT-20260720-WA0013.opus'), path: '06-MEDIA\\voice-memos\\Download\\PTT-20260720-WA0013.opus', bytes: 735349,
      label: 'WhatsApp voice note, opus', meta: [['File', 'PTT-20260720-WA0013.opus'], ['Size', '735,349 bytes'], ['Dossier duration', '4 min monologue'], ['Recipient', 'Not named in the file']]
    },
    transcription: { kind: 'text', label: 'TurboScribe .txt', path: '06-MEDIA\\voice-memos\\Download\\PTT-20260720-WA0013.txt', chars: voiceText.length, text: voiceText, footer: 'Reproduced in full from the staged .txt, including the service footer.' },
    annotations: [
      { match: 'Rapid action dogs', note: 'Dossier flags "rapid action dogs" as a machine mishearing. Likely RAF, but do not present the correction as verified text.' },
      { match: 'Abhijit Dibke', note: 'Name produced by the machine transcript. Dossier: treat names other than the poster\'s as unverified.' },
      { match: '(Transcribed by TurboScribe. Go Unlimited to remove this message.)', note: 'Service footer kept from the .txt so the machine origin stays visible.' }
    ],
    verification: [['Audio file', 'Present, 735,349 bytes'], ['Transcript source', 'TurboScribe machine output'], ['Dossier cross-check', 'Mishearings and unverified names flagged'], ['Human review', 'Not recorded']],
    provenance: '06-MEDIA\\voice-memos\\Download\\', related: ['protest-note', 'protest-leg', 'protest-toes', 'protest-protocol'], relatedDocs: ['protest-dossier', 'ocr-protest']
  },
  {
    id: 'ocr-protest', objectId: 'protest-ocr', title: 'Delhi Police statement screenshot', kind: 'ocr', typeLabel: 'Screenshot + OCR row',
    status: 'Needs verification', statusNote: 'Windows OCR (en-US) output with visible character noise. The screenshot is the primary record; the text is a machine capture.',
    original: {
      kind: 'image', src: href('06-MEDIA/Pictures/Instagram/IMG_20260720_164410_592.webp'), preview: 'assets/thumbs/ocr-protest-orig.jpg', path: '06-MEDIA\\Pictures\\Instagram\\IMG_20260720_164410_592.webp', bytes: 431276,
      label: 'Instagram screenshot, 20 Jul 2026', meta: [['File', 'IMG_20260720_164410_592.webp'], ['Size', '431,276 bytes'], ['Dimensions', '900 x 1600 (converted copy)'], ['Context', 'Protest week counter-claim stream']]
    },
    transcription: { kind: 'text', label: 'OCR row from ocr-jul19-21.tsv', path: '00-INDEX\\ocr-jul19-21.tsv', chars: 630, text: ocrText, footer: 'Row text reproduced as emitted by Windows OCR. No words corrected.' },
    annotations: [
      { match: 'bv Delhi Police', note: 'OCR noise for "by Delhi Police". The screenshot is authoritative.' },
      { match: 'fall prav to anv rumour/ misgivings', note: 'OCR noise for "fall prey to any rumour/misgivings".' },
      { match: 'Othelitterateman', note: 'OCR of interface counts and labels, not part of the statement wording.' },
      { match: 'Kaye&ueh Kayakuchi.Bazaar', note: 'OCR garble over Instagram interface text. Ignore when reading the statement.' }
    ],
    verification: [['Source image', 'Present, 431,276 bytes'], ['OCR row', '43-image TSV row, 630 characters'], ['Dossier cross-check', 'Filed as an observed screenshot, not a verified fact'], ['Human review', 'Not recorded']],
    provenance: '06-MEDIA\\Pictures\\Instagram\\ and 00-INDEX\\ocr-jul19-21.tsv', related: ['protest-note', 'protest-ocr', 'protest-voice'], relatedDocs: ['voice-protest', 'protest-dossier']
  },
  {
    id: 'protest-dossier', objectId: 'protest-note', title: 'The Protest - Sansad Marg, 20 July 2026', kind: 'markdown', typeLabel: 'Vault note, source vs rendered',
    status: 'Transcribed', statusNote: 'Native Markdown, not a machine transcription. Frontmatter marks the note as derived: true.',
    original: { kind: 'markdown', path: 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md', bytes: 6763, label: 'Raw Markdown file', text: dossierMd },
    transcription: { kind: 'rendered', label: 'Rendered Markdown', chars: dossierMd.length, text: dossierMd, footer: 'Rendered from the staged .md without editorial changes.' },
    annotations: [
      { match: 'not verified facts', note: 'The dossier separates observed screenshots and police statements from verified claims.' },
      { match: 'rapid action dogs', note: 'The dossier itself flags this transcript phrase as a machine mishearing.' },
      { match: 'derived: true', note: 'Frontmatter marks this as a derived compilation, not a contemporaneous log.' }
    ],
    verification: [['Source file', 'Present, 6,763 bytes'], ['Frontmatter', 'derived: true'], ['Sources listed', '4: voice txt, 2 OCR TSVs, protocol HTML'], ['Independent review', 'Not recorded']],
    provenance: 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\', related: ['protest-voice', 'protest-leg', 'protest-toes', 'protest-protocol', 'protest-ocr'], relatedDocs: ['voice-protest', 'ocr-protest', 'nihari-analysis']
  },
  {
    id: 'nihari-analysis', objectId: 'nihari-analysis', title: 'Niharika export: deep analysis', kind: 'markdown', typeLabel: 'Derived analysis, source vs rendered',
    status: 'Transcribed', statusNote: 'Native Markdown, derived analysis. PDF and docx bodies are unextracted per its own Limitations section.',
    original: { kind: 'markdown', path: '00-INDEX\\nihari-analysis\\ANALYSIS.md', bytes: 5878, label: 'Raw Markdown file', text: analysisMd },
    transcription: { kind: 'rendered', label: 'Rendered Markdown', chars: analysisMd.length, text: analysisMd, footer: 'Rendered from the staged .md without editorial changes.' },
    annotations: [
      { match: 'Limitations', note: 'The report states that PDF and docx bodies were unextracted and substance was inferred from chat context.' },
      { match: 'EXPORT GAP', note: 'The analysis calls 4 Sep to 23 Dec an export gap for the first export; the transfer export narrows the real gap to 3 Sep to 11 Oct.' },
      { match: 'derived: true', note: 'Not present in this file; see the vault notes for derived flags.' }
    ],
    verification: [['Source file', 'Present, 5,878 bytes'], ['Header', 'Staged copy analysis, 25 Dec 2026'], ['Derived', 'Yes. Produced by an analysis agent during staging'], ['Unverified claims', 'Project substance inferred from chat where bodies were unextracted']],
    provenance: '00-INDEX\\nihari-analysis\\', related: ['nihari-chat', 'nihari-staged', 'classmate-db'], relatedDocs: ['protest-dossier']
  }
];
// remove the annotation that does not apply
documents[3].annotations = documents[3].annotations.filter(a => a.match !== 'derived: true');

// ---------------------------------------------------------------- timeline
const day0 = Date.UTC(2019, 6, 1);
const fromDay = d => new Date(day0 + d * 864e5).toISOString().slice(0, 10);
const beatCat = {
  2298: 'xd', 2363: 'xd', 2366: 'xd', 2383: 'xd', 2413: 'xd',
  2423: 'niharika', 2430: 'study', 2509: 'study',
  2512: 'kasar', 2517: 'kasar', 2531: 'kasar', 2540: 'kasar', 2544: 'kasar', 2549: 'kasar',
  2576: 'protest', 2609: 'placement', 2619: 'placement', 2629: 'placement',
  2660: 'niharika', 2696: 'placement', 2723: 'study', 2734: 'archive'
};
const timeline = window_LIFE_beats().map(b => ({
  date: fromDay(b.d), precision: 'day', approx: false, cat: beatCat[b.d] || 'other',
  title: b.label, detail: `Life Timeline beat ${b.d} (source noted there: ${b.src}).`, source: '03-PROJECTS\\life-timeline\\data.js', obj: null
}));
function window_LIFE_beats() {
  const js = read('03-PROJECTS/life-timeline/data.js');
  const m = js.match(/window\.LIFE=(\{.*\})\s*;?\s*$/s);
  const LIFE = JSON.parse(m[1]);
  return LIFE.beats;
}

const extraTimeline = [
  ['2026-02-17', 'xd', 'Furnifolio poster shared for 19 Feb event', 'Zoha shares IMG-20260217-WA0014.jpg at 4:00 pm with "students coordinators dekho". Poster advertises the live model challenge for 19 Feb 2026.', '02-ZOHA-CLUB\\zoha\\WhatsApp Chat with Zoha.txt', 'xd-poster'],
  ['2026-02-19', 'xd', 'Furnifolio live model challenge (poster date)', 'Event date printed on the poster shared on 17 Feb 2026. No attendance or outcome record was found in the dump.', '02-ZOHA-CLUB\\zoha\\IMG-20260217-WA0014.jpg', 'xd-poster'],
  ['2026-04-20', 'cognition', 'narrative_system.html shipped', 'ANALYSIS.md work log: "ships narrative_system.html". A 168,235-byte copy sits in 99-DUPES and in the nihari-analysis folder.', '00-INDEX\\nihari-analysis\\ANALYSIS.md', null],
  ['2026-05-15', 'cognition', 'COGNITION v4 file last modified', 'Single-file cognitive architecture page, 112,623 bytes, 2,292 lines. Only COGNITION source found on disk; no v5 file exists in the archive.', '03-PROJECTS\\cognition\\Download\\swapnil_COGNITION_v4.html', 'cognition-v4'],
  ['2026-07-18', 'protest', 'Swappy asks Niharika about Jantar Mantar', 'Chat line 18/07/26, 12:43: "are you going to go jantar mantar?" Cited by the protest dossier as prior context (Nihari export L26444).', '00-INDEX\\nihari-sep-dec\\WhatsApp Chat with Nihari.txt', 'protest-note'],
  ['2026-07-20', 'protest', 'Voice note and injury photos captured', 'PTT-20260720-WA0013.opus; IMG_20260720_193041455.jpg at 19:30; IMG_20260720_194243674.jpg at 19:42. The dossier flags mishearings in the machine transcript.', '06-MEDIA\\voice-memos\\Download\\ and 06-MEDIA\\DCIM\\Camera\\', 'protest-voice'],
  ['2026-07-21', 'protest', 'OCR capture covers 19 to 21 July images', 'ocr-jul19-21.tsv: 43 images, 35 rows with text, Windows OCR en-US. A second TSV covers 77 frames of the edit video.', '00-INDEX\\ocr-jul19-21.tsv', 'protest-ocr'],
  ['2026-08-30', 'placement', 'Classmate project database v2 compiled', 'ANALYSIS.md: v2 Exhaustive Public Crawl, 101 verified projects, 9 live portfolio surfaces, 13-person UX cohort, purpose "Placement Cell".', '00-INDEX\\nihari-analysis\\classmate-project-database.md', 'classmate-db'],
  ['2026-09-03', 'niharika', 'Record gap begins in the Niharika exports', 'No records in either export from 3 Sep to 11 Oct 2026. ANALYSIS dates the last work message of the first export to 03/09, 12:33.', 'README.md; 00-INDEX\\nihari-analysis\\ANALYSIS.md', 'nihari-chat'],
  ['2026-12-25', 'archive', 'Archive reorganised, transfer export added, Life Timeline built', 'README: D:\\phonme reorganized 2026-12-25, full provenance in 00-INDEX. Transfer export added (66,591 msgs) and Kept built at 03:03 UTC.', 'README.md', 'readme']
].map(([date, cat, title, detail, source, obj]) => ({ date, precision: 'day', approx: false, cat, title, detail, source, obj }));

for (const e of timeline) {
  if (e.title.includes('(approx)')) { e.approx = true; }
}
timeline.push(...extraTimeline);
timeline.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

const undated = [
  { date: null, precision: null, approx: false, cat: 'protest', title: 'Police as Performers: field protocol v2', detail: 'No reliable date in the archive. Vault note status: "protocol complete; fieldwork not evidenced". No fieldwork output exists in the phone dump as of 25 Dec 2026.', source: 'Documents\\SWAPPY\\SWAPPY\\08 PROJECTS\\Police as Performers.md', obj: 'protest-protocol' },
  { date: null, precision: null, approx: false, cat: 'archive', title: 'Encrypted msgstore backups', detail: 'msgstore*.crypt14 files need the phone key, so no readable date range can be established from them here. Cloud backup is not extractable (README).', source: 'README.md', obj: 'android-backup' },
  { date: null, precision: null, approx: false, cat: 'protest', title: 'Handwritten list photographed inside the edit video', detail: 'The dossier records a photographed handwritten list at the end of the 154 s supercut. It was not legible at frame level; its text stays unread and undated.', source: 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md', obj: 'protest-note' }
];

// ---------------------------------------------------------------- spans, chats
const LIFE = (() => { const m = read('03-PROJECTS/life-timeline/data.js').match(/window\.LIFE=(\{.*\})\s*;?\s*$/s); return JSON.parse(m[1]); })();
const chats = LIFE.chat.map(c => ({
  name: c.name, self: c.self, total: c.pairs.reduce((a, p) => a + p[1], 0),
  start: fromDay(c.pairs[0][0]), end: fromDay(c.pairs[c.pairs.length - 1][0])
}));
const spans = LIFE.spans.map(s => ({ id: s.id, label: s.label, s: s.s, e: s.e, approx: !!s.approx, src: s.src, gap: s.gap ? [fromDay(s.gap[0]), fromDay(s.gap[1])] : null }));

// ---------------------------------------------------------------- cognition graph for v5
const O = Object.fromEntries(objects.map(o => [o.id, o]));
const node = (id, ring, label, metric, obj, summary, facts, extra = {}) => {
  const o = obj ? O[obj] : null;
  return {
    id, ring, label, metric, obj: obj || null, jump: extra.jump || (o ? `#wall?focus=${o.id}` : '#timeline'),
    summary, facts,
    provenance: extra.provenance || (o ? o.source.path : '03-PROJECTS\\life-timeline\\data.js'),
    href: extra.href || (o ? o.source.href : null),
    tags: extra.tags || (o ? o.tags : ['life-timeline'])
  };
};

const cogNodes = [
  node('niharika', 'people', 'Niharika', '62,344 msgs', 'nihari-chat',
    'Central person node in the Life Timeline chat index. ANALYSIS describes a design student at Amity Noida (2023-27 cohort, different section), placement coordinator, mutual QA partner on client builds and NTCC work.',
    [['Messages in index', '62,344 over 17 Feb to 25 Dec 2026'], ['Transfer export', '66,591 messages, 17 Feb to 15 Dec 2026, 207 active days'], ['Export gap', '3 Sep to 11 Oct 2026'], ['Work link', 'QA on guest portal; client stack in same work log']],
    { tags: ['people', 'nihari', 'chat'] }),
  node('yaman', 'people', 'Yaman', '32,182 msgs', null,
    'Second-largest personal chat total in the Life Timeline index. Not otherwise featured as a physical object on the gallery wall.',
    [['Messages', '32,182'], ['Span', '9 Jul to 3 Nov 2025'], ['Source', '03-PROJECTS\\life-timeline\\data.js chat totals']],
    { provenance: '03-PROJECTS\\life-timeline\\data.js', href: '03-PROJECTS/life-timeline/index.html', tags: ['people', 'chat'] }),
  node('khushayy', 'people', 'Khushayy', '5,352 msgs', null,
    'Third personal chat total in the index, spanning 2023 to 2025. No file named Khushayy appears in the 05-PEOPLE-CHATS folder scan.',
    [['Messages', '5,352'], ['Span', '17 Apr 2023 to 10 Oct 2025'], ['Local export', 'No Khushayy file in 05-PEOPLE-CHATS (folder scan, 5 files)']],
    { provenance: '03-PROJECTS\\life-timeline\\data.js', href: '03-PROJECTS/life-timeline/index.html', tags: ['people', 'chat'] }),
  node('zoha', 'people', 'Zoha', '765 + 378 msgs', 'zoha-club',
    'Two Zoha chat records: Amity export (765 messages) and club export (378 messages). The XD election beat names Zoha as co-president with Himanshi, with Swapnil as secretary.',
    [['Amity export', '765 messages, 15 Oct 2025 to 15 Jan 2026'], ['Club export', '378 messages, 17 Feb to 6 Aug 2026'], ['XD role', 'Co-president (Life Timeline beat 2363, 19 Dec 2025)'], ['Poster', 'Shared 17 Feb 2026, 4:00 pm']],
    { tags: ['people', 'zoha', 'xd-club'] }),

  node('protest-week', 'practice', 'Protest week', '19 to 21 Jul 2026', 'protest-note',
    'Practice node for the Sansad Marg march and its evidence trail: dossier, voice note, two injury photos, OCR capture and the Police as Performers protocol.',
    [['Span', '19 to 21 Jul 2026 (Life Timeline)'], ['Own account', 'PTT-20260720-WA0013, 4 min monologue'], ['Dossier caveat', 'Counter-claims held as observed screenshots, not verified facts'], ['Fieldwork', 'Protocol complete; fieldwork not evidenced']],
    { provenance: 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md', tags: ['practice', 'protest'] }),
  node('kasar', 'practice', 'Kasar residency', '17 May to 28 Aug 2026', 'kasar-commons',
    'Residency span in the Life Timeline index. ANALYSIS corrects the arrival record: on site 4 to 6 Jun 2026; first explicit residency statement 8 Jun; NOC dated 23 Jun in chat.',
    [['Index span', '17 May to 28 Aug 2026'], ['Arrival', 'On site 4 to 6 Jun 2026 (ANALYSIS correction)'], ['NOC', '23 Jun 2026 in chat (ANALYSIS)'], ['Shipped stack', 'stars-pines, ridge-bell, guest portal, digidhaara, Kasar Commons']],
    { tags: ['practice', 'kasar'] }),
  node('xd-club', 'practice', 'XD Club arc', '15 Oct 2025 to 6 Aug 2026', 'xd-poster',
    'Experience Design Club arc: span recorded in Life Timeline, election beat on 19 Dec 2025 and the Furnifolio poster in the Zoha export.',
    [['Span', '15 Oct 2025 to 6 Aug 2026 (Life Timeline)'], ['Election beat', '19 Dec 2025: co-presidents Zoha and Himanshi, Swapnil secretary'], ['Poster', 'Furnifolio live model challenge, event 19 Feb 2026'], ['Screening / Quiz', 'Prabal screening 22 Dec 2025; Quiz 1 on 8 Jan 2026']],
    { tags: ['practice', 'xd-club', 'zoha'] }),
  node('placement-sprint', 'practice', 'Placement sprint', '22 Aug to 3 Sep 2026', null,
    'Life Timeline span for the placement push. ANALYSIS work log places classmate DB v2, the neuroinclusive paper, placement brochure and portfolio_obervatory seeding inside it.',
    [['Span', '22 Aug to 3 Sep 2026 (Life Timeline)'], ['Classmate DB', 'v2 compiled 30 Aug 2026: 101 verified projects'], ['Portfolio', 'Seeded 23 Aug; pushed 1 Sep 2026 00:04'], ['Last work message', '3 Sep 2026, 12:33 (first export, ANALYSIS)']],
    { provenance: '03-PROJECTS\\life-timeline\\data.js', href: '03-PROJECTS/life-timeline/index.html', jump: '#timeline?cat=placement', tags: ['practice', 'placement'] }),
  node('exhibition', 'practice', 'Portfolio exhibition', '11 to 12 Sep 2026', null,
    'Two-day span in the Life Timeline index. The next placement beat is the portfolio deadline on 17 Nov 2026.',
    [['Span', '11 to 12 Sep 2026 (Life Timeline)'], ['Earlier dated beat', 'Placement sprint ends 3 Sep; chasing 20 NCR companies for 11 Sep (ANALYSIS, 3 Sep)'], ['Later beat', 'Portfolio deadline, 17 Nov 2026']],
    { provenance: '03-PROJECTS\\life-timeline\\data.js', href: '03-PROJECTS/life-timeline/index.html', jump: '#timeline?cat=placement', tags: ['practice', 'placement'] }),

  node('police-protocol', 'builds', 'Police as Performers', 'protocol v2', 'protest-protocol',
    'Field protocol artefact for a study of identity, command and discretion in Delhi protest policing. No fieldwork output is evidenced.',
    [['File', '51,918 bytes, single HTML'], ['Version', 'Field protocol v2'], ['Thesis', 'Whether behaviour changes with visibility, identity, command, unit and interaction'], ['Fieldwork', 'Not evidenced (vault note, 25 Dec 2026)']],
    { tags: ['builds', 'protest', 'protocol'] }),
  node('kasar-commons', 'builds', 'Kasar Commons', '80.6 KB HTML', 'kasar-commons',
    'Interactive Kasar Devi atlas and Commons page from the residency build run.',
    [['File', '80,565 bytes, HTML'], ['Dated beat', '14 Jun 2026: Kasar Commons roadmap (field reportage)'], ['Folder', '03-PROJECTS\\kasar\\Download']],
    { tags: ['builds', 'kasar', 'html'] }),
  node('guest-portal', 'builds', 'Guest portal v3', '92.7 KB HTML', 'guest-portal',
    'Guest ordering side of the Kasar Devi property stack; Niharika live-QA\'d a burger order end-to-end per ANALYSIS.',
    [['File', '92,716 bytes, HTML'], ['Lines', '2,768 (analysis)'], ['Final', '18 Jun 2026'], ['QA', 'Niharika live-QA\'d a burger order (analysis)']],
    { tags: ['builds', 'kasar', 'client'] }),
  node('stars-pines', 'builds', 'Stars and Pines v3', '63.2 KB HTML', 'stars-pines',
    'Cafe site for Amrit at Kasar Devi, shipped 5 Jun 2026 per the analysis work log.',
    [['File', '63,169 bytes, HTML'], ['Lines', '2,047 (analysis)'], ['Shipped', '5 Jun 2026'], ['Repo named', 'swappy-ops/stars-pines (analysis)']],
    { tags: ['builds', 'kasar', 'client'] }),
  node('ridge-bell', 'builds', 'Ridge Bell staff app', '70.0 KB HTML', 'ridge-bell',
    'Staff-side order screen for the two-person Kasar Devi property team, final on 18 Jun 2026.',
    [['File', '70,039 bytes, HTML'], ['Lines', '2,278 (analysis)'], ['Final', '18 Jun 2026'], ['Flow', 'Two-person staff order screen; guest PIN (analysis)']],
    { tags: ['builds', 'kasar', 'client'] }),
  node('portfolio-observatory', 'builds', 'portfolio_obervatory', 'pushed 1 Sep 2026', null,
    'Placement sprint build. ANALYSIS: seeded 23 Aug as a "search engine of the 8 portfolio projects, tagging all"; Life Timeline beat 2619 records the GitHub push at 1 Sep 2026 00:04.',
    [['Repo named', 'github.com/swappy-ops/portfolio_obervatory (ANALYSIS)'], ['Seeded', '23 Aug 2026 (ANALYSIS)'], ['Pushed', '1 Sep 2026 00:04 (Life Timeline beat 2619)'], ['Companion page', 'placement-brochure.html, 614 lines (ANALYSIS)']],
    { provenance: '00-INDEX\\nihari-analysis\\ANALYSIS.md', href: '00-INDEX/nihari-analysis/ANALYSIS.md', jump: '#timeline?cat=placement', tags: ['builds', 'placement'] }),

  node('cognition-v4', 'record', 'COGNITION v4', '112.6 KB single HTML', 'cognition-v4',
    'Only COGNITION source on disk. Eleven sections, canvas environment and seven-state vocabulary. v5 does not exist in the archive; this page is a new build for PHONEDATA.',
    [['File', '112,623 bytes, single HTML'], ['Modified', '15 May 2026'], ['Sections', '11'], ['States', 'observer, fractured, reactor, oracle, archivist, dissolution, ascension'], ['v5 source', 'Not present in archive']],
    { tags: ['record', 'cognition', 'source'] }),
  node('life-timeline', 'record', 'Life Timeline', '38,469 dated artefacts', 'life-timeline',
    'Sibling data portrait of D:\\phonme: dated artefacts, chats, spans, beats and journal entries. Many dated links on this map come from its dataset.',
    [['Built', '25 Dec 2026'], ['Dated artefacts', '38,469'], ['Chat messages', '105,685'], ['Spans / beats', '9 / 22'], ['Journal', '343 entries']],
    { tags: ['record', 'index', 'timeline'] }),
  node('nihari-export', 'record', 'Niharika export', '66,591 messages', 'nihari-chat',
    'The staged transfer export behind the Niharika node: 66,591 messages over 207 active days, with a real gap from 3 Sep to 11 Oct 2026.',
    [['Messages', '66,591'], ['Active days', '207'], ['Span', '17 Feb to 15 Dec 2026'], ['Gap', '3 Sep to 11 Oct 2026'], ['File', '3,968,981 bytes, txt']],
    { tags: ['record', 'nihari', 'chat'] }),
  node('protest-ocr', 'record', 'Protest OCR set', '43 images / 35 with text', 'protest-ocr',
    'Windows OCR output for 43 images from 19 to 21 Jul 2026, with 35 rows containing text. Noisy machine text, not verified transcription.',
    [['Coverage', '43 images, 19 to 21 Jul 2026'], ['Rows with text', '35'], ['Engine', 'Windows OCR, en-US'], ['Companion', 'ocr-jul20-edit-fullres.tsv: 77 frames']],
    { tags: ['record', 'protest', 'ocr'] }),
  node('archive-dupes', 'record', '99-DUPES', '253 hash-verified files', 'dupes',
    'Hash-verified redundant copies set aside by the archive reorganisation: 253 files, about 806.9 MB, kept rather than deleted.',
    [['Files', '253'], ['Size', '806.9 MB'], ['Report', '00-INDEX\\duplicates.csv'], ['Cross-check', 'duplicates-android-cross.csv present']],
    { tags: ['record', 'archive', 'duplicates'] })
];

// Fix the Khushayy fact after checking the real folder file name at build time.
const peopleDir = '05-PEOPLE-CHATS';
const peopleFiles = fs.readdirSync(path.join(ROOT, peopleDir)).filter(f => /khush/i.test(f));
if (peopleFiles.length) {
  cogNodes.find(n => n.id === 'khushayy').facts[2] = ['Local export', `${peopleDir}\\${peopleFiles[0]}`];
}

const cogEdges = [
  ['niharika', 'guest-portal', 'documented', 'Niharika live-QA\'d a burger order', 'ANALYSIS.md work log: guest portal v3 shipped 18 Jun 2026; Niharika live-QA\'d a burger order end-to-end.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['niharika', 'kasar', 'documented', 'Client stack shipped during the chat span', 'ANALYSIS work log places the Kasar client stack (5 to 18 Jun 2026) inside the chat period; guest portal QA is attributed to Niharika.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['kasar', 'kasar-commons', 'documented', 'Commons page from the residency', 'Life Timeline beat 2540 dates the Kasar Commons roadmap to 14 Jun 2026 inside the residency span (17 May to 28 Aug 2026).', '03-PROJECTS\\life-timeline\\data.js'],
  ['kasar', 'stars-pines', 'documented', 'Cafe site shipped during residency', 'ANALYSIS work log: stars and pines shipped 5 Jun 2026, on site during the Kasar build sessions (4 to 6 Jun).', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['kasar', 'ridge-bell', 'documented', 'Staff app from the property stack', 'ANALYSIS: ridge-bell staff app final on 18 Jun 2026 for the two-person Kasar Devi property team.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['kasar', 'guest-portal', 'documented', 'Guest portal from the property stack', 'ANALYSIS work log and Life Timeline beat 2544: guest portal v3 final on 18 Jun 2026.', '00-INDEX\\nihari-analysis\\ANALYSIS.md'],
  ['protest-week', 'police-protocol', 'documented', 'Protocol listed as a dossier source', 'The protest dossier names Police as Performers.html and describes field protocol v2 under research turned into project.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-week', 'protest-ocr', 'documented', 'OCR set covers 19 to 21 July', 'The dossier OCR artefacts section names ocr-jul19-21.tsv: 43 images from 19 to 21 Jul 2026.', 'Documents\\SWAPPY\\SWAPPY\\05 EXPERIENCES\\The Protest - Sansad Marg, 20 July 2026.md'],
  ['protest-week', 'niharika', 'documented', 'Prior context line in the chat', 'Protest dossier prior context: 18 Jul 2026 12:43, "are you going to go jantar mantar?" (Nihari export L26444).', '00-INDEX\\nihari-sep-dec\\WhatsApp Chat with Nihari.txt'],
  ['niharika', 'nihari-export', 'documented', 'Person node and transfer record', 'Niharika node totals the Life Timeline index; the export node is the staged transfer file covering 17 Feb to 15 Dec 2026.', '00-INDEX\\nihari-sep-dec\\WhatsApp Chat with Nihari.txt'],
  ['xd-club', 'zoha', 'documented', 'Zoha co-president of XD Club', 'Life Timeline beat 2363 (19 Dec 2025): XD election, co-presidents Zoha and Himanshi, Swapnil secretary.', '03-PROJECTS\\life-timeline\\data.js'],
  ['xd-club', 'life-timeline', 'documented', 'Indexed span and beats', 'Life Timeline spans include XD Club arc (15 Oct 2025 to 6 Aug 2026) and XD beats from 15 Oct 2025 to 8 Jan 2026.', '03-PROJECTS\\life-timeline\\data.js'],
  ['placement-sprint', 'portfolio-observatory', 'documented', 'Seeded and pushed inside the sprint', 'ANALYSIS: portfolio_obervatory seeded 23 Aug 2026; Life Timeline beat 2619: pushed to GitHub 1 Sep 2026 00:04, inside the sprint span.', '03-PROJECTS\\life-timeline\\data.js'],
  ['life-timeline', 'niharika', 'documented', 'Chat totals come from the index', 'Life Timeline data.js totals Niharika at 62,344 messages from 17 Feb to 25 Dec 2026 (both exports).', '03-PROJECTS\\life-timeline\\data.js'],
  ['life-timeline', 'archive-dupes', 'documented', 'Same archive inventory', 'Life Timeline README: built from D:\\phonme. README records 253 hash-verified duplicates kept in 99-DUPES.', '03-PROJECTS\\life-timeline\\README.md'],
  ['life-timeline', 'protest-week', 'documented', 'Indexed span and beat', 'Life Timeline spans include Protest week (19 to 21 Jul 2026) and beat 2576: Sansad Marg protest, injury, hospital.', '03-PROJECTS\\life-timeline\\data.js'],
  ['life-timeline', 'exhibition', 'documented', 'Indexed span', 'Life Timeline spans include Portfolio exhibition (11 to 12 Sep 2026) and beat 2696, portfolio deadline on 17 Nov 2026.', '03-PROJECTS\\life-timeline\\data.js'],
  ['protest-ocr', 'police-protocol', 'inferred', 'Shared subject, no stated link', 'Both concern documenting police conduct around the July 2026 protest week. The dossier does not say the OCR set was used in the protocol. Analyst inference only.', 'No citation found. Analyst note, 25 Dec 2026.'],
  ['cognition-v4', 'life-timeline', 'inferred', 'Unverified parallel: personal archive surfaces', 'Both are single-surface personal archive interfaces in the same dump. No source on disk records COGNITION v4 as an input to Life Timeline. Analyst observation only.', 'No citation found. Analyst note, 25 Dec 2026.']
].map(([from, to, type, label, why, evidence], i) => ({ id: `L-${String(i + 1).padStart(2, '0')}`, from, to, type, label, why, evidence }));

const cognition = {
  sourceNote: 'Evidence orbits is the PHONEDATA evidence room\'s orbital survey chart, shaped by the vocabulary of swapnil_COGNITION_v4.html (modified 15 May 2026). Every node, count and link below comes from archive records; the seven state names are conceptual vocabulary inherited from v4, not a diagnosis or a data label. The canonical COGNITION v5 document is hosted at swappy-ops.github.io/PHONEDATA/cognition-v5/.',
  states: ['observer', 'fractured', 'reactor', 'oracle', 'archivist', 'dissolution', 'ascension'],
  rings: [
    { id: 'people', label: 'People', note: 'Chat totals from the Life Timeline index' },
    { id: 'practice', label: 'Practice', note: 'Dated spans and lived arcs' },
    { id: 'builds', label: 'Builds', note: 'Artefacts shipped or written' },
    { id: 'record', label: 'Record', note: 'Indexes, exports and source files' }
  ],
  nodes: cogNodes, edges: cogEdges
};

const data = {
  meta: {
    name: 'PHONEDATA', signature: 'D:\\phonme\\00-INDEX\\CASE-2026-12-25', archive: 'D:\\phonme',
    generated: '2026-12-25', reorganized: '2026-12-25',
    inventory: { files: 38425, topFolders: 17, messages: 105685, duplicates: 253, voiceNotes: 10430 },
    note: 'Every record here is drawn from files in D:\\phonme. Derived notes and analyst inferences are labelled as such. PHONEDATA-paper-room is the canonical entry point; the COGNITION v5 document is hosted in PHONEDATA.'
  },
  threads: {
    documented: { label: 'Documented', note: 'Explicitly stated or listed by a named archive source. Solid red thread.' },
    series: { label: 'Same series', note: 'Same folder, work log or dated run, without claiming a direct citation. Dashed amber thread.' },
    inferred: { label: 'Unverified', note: 'Analyst observation with no citation. Dotted grey thread. Not a finding.' }
  },
  objects, relationships, documents, timeline, undated, spans, chats, cognition
};

const out = 'window.PHONEDATA=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';\n';
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'data.js'), out, 'utf8');
console.log('data.js', (out.length / 1024).toFixed(1) + ' KB', 'objects', objects.length, 'threads', relationships.length, 'docs', documents.length, 'timeline', timeline.length, 'undated', undated.length, 'cog nodes', cogNodes.length, 'cog edges', cogEdges.length);
console.log('zoha ext', JSON.stringify(zohaExt), 'files', zohaFiles, 'nihari staged', nihariStagedFiles, 'khushayy files', peopleFiles);

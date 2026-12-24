import { DocumentProject } from '../types/studio';
import { uid } from '../services/storage';

export type DocumentTemplateCategory =
  | 'Elternbriefe'
  | 'Ausflüge & Aktionen'
  | 'Präsentationsvorbereitung'
  | 'Referat & Feedback'
  | 'Klassenleitung & Protokolle';

export const DOCUMENT_TEMPLATE_CATEGORIES: ('Alle' | DocumentTemplateCategory)[] = [
  'Alle',
  'Elternbriefe',
  'Ausflüge & Aktionen',
  'Präsentationsvorbereitung',
  'Referat & Feedback',
  'Klassenleitung & Protokolle',
];

export interface DocumentTemplateItem {
  id: string;
  category: DocumentTemplateCategory;
  title: string;
  description: string;
  accentHex: string;
  tags: string[];
  orientation?: 'portrait' | 'landscape';
  buildDocument: (teacherName: string, schoolName: string) => DocumentProject;
}

function makeDoc(
  title: string,
  html: string,
  opts: {
    teacherName: string;
    schoolName: string;
    accentColor: string;
    headerText?: string;
    footerText?: string;
    orientation?: 'portrait' | 'landscape';
    borderStyle?: DocumentProject['borderStyle'];
    designPreset?: DocumentProject['designPreset'];
    headerStyle?: DocumentProject['headerStyle'];
    margins?: number;
  }
): DocumentProject {
  const m = opts.margins ?? 16;
  const landscape = opts.orientation === 'landscape';
  return {
    id: uid('doc'),
    title,
    paperFormat: 'A4',
    orientation: opts.orientation ?? 'portrait',
    customWidthMm: landscape ? 297 : 210,
    customHeightMm: landscape ? 210 : 297,
    marginsMm: { top: m, right: m, bottom: m, left: m },
    headerText: opts.headerText ?? `${opts.schoolName} · ${opts.teacherName}`,
    footerText: opts.footerText ?? title,
    showPageNumbers: true,
    pageBgColor: '#ffffff',
    borderStyle: opts.borderStyle ?? 'none',
    designPreset: opts.designPreset ?? 'modern',
    accentColor: opts.accentColor,
    headerStyle: opts.headerStyle ?? 'banner',
    pages: [{ id: uid('pg'), html }],
    floatingItems: [],
    updatedAt: new Date().toISOString(),
  };
}

const slip = (label: string, text: string) => `
  <div style="margin-top:20px;border-top:2px dashed #64748b;padding-top:10px;">
    <p style="margin:0 0 6px;font-size:10px;color:#64748b;">✂ Hier abtrennen und unterschrieben zurückgeben</p>
    <p style="margin:0 0 4px;"><strong>${label}</strong></p>
    <p style="margin:0 0 8px;font-size:11.5px;">${text}</p>
    <p style="margin:0 0 6px;font-size:11.5px;">Name des Kindes: _________________________ &nbsp;&nbsp; Klasse: ________</p>
    <p style="margin:0;font-size:11.5px;">Datum: _______________ &nbsp;&nbsp; Unterschrift Erziehungsberechtigte: _________________________</p>
  </div>
`;

export const DOCUMENT_TEMPLATES: DocumentTemplateItem[] = [
  /* ===================== ELTERNBRIEFE ===================== */
  {
    id: 'doc_tpl_elternbrief_allgemein',
    category: 'Elternbriefe',
    title: 'Elternbrief (Allgemein) mit Rücklaufzettel',
    description: 'Klassischer, freundlich formulierter Informationsbrief mit Platz für Datum, Anliegen und abtrennbarer Empfangsbestätigung.',
    accentHex: '#0284c7',
    tags: ['Mit Rücklaufzettel', 'A4 Hoch'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Elternbrief — Allgemeine Information',
        `
        <div style="border-bottom:3px solid #0284c7;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0284c7;font-weight:700;">${schoolName}</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Information für Eltern und Erziehungsberechtigte</h1>
          <div style="font-size:11.5px;color:#475569;">Klasse: ________ &nbsp;·&nbsp; Datum: _______________ &nbsp;·&nbsp; Lehrkraft: ${teacherName}</div>
        </div>
        <p><strong>Betreff:</strong> ____________________________________________________</p>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>hiermit möchte ich Sie über ein aktuelles Anliegen in unserer Klasse informieren:</p>
        <p>[Hier Ihren Brieftext einfügen — z. B. organisatorische Hinweise, Termine, benötigte Materialien oder ein gemeinsames Projekt.]</p>
        <div style="background:#f1f5f9;border-left:4px solid #0284c7;padding:10px 12px;border-radius:6px;margin:14px 0;">
          <p style="margin:0 0 4px;"><strong>Wichtige Termine / Hinweise auf einen Blick:</strong></p>
          <ul style="margin:0;padding-left:18px;font-size:12px;">
            <li>Termin / Abgabe: ___________________________</li>
            <li>Uhrzeit / Ort: ___________________________</li>
            <li>Mitbringen / Erledigen: ___________________________</li>
          </ul>
        </div>
        <p>Bei Rückfragen können Sie sich jederzeit gerne über die Schule oder schriftlich über das Hausaufgabenheft melden.</p>
        <p>Vielen Dank für Ihre Unterstützung und freundliche Grüße</p>
        <p style="margin-top:16px;"><strong>${teacherName}</strong><br/><span style="font-size:11px;color:#64748b;">Klassenleitung · ${schoolName}</span></p>
        ${slip('Rücklaufabschnitt / Empfangsbestätigung', 'Den Elternbrief habe ich zur Kenntnis genommen.')}
        `,
        { teacherName, schoolName, accentColor: '#0284c7' }
      ),
  },
  {
    id: 'doc_tpl_elternabend',
    category: 'Elternbriefe',
    title: 'Einladung zum Elternabend',
    description: 'Strukturierte Einladung mit Datum, Uhrzeit, Raum, Tagesordnung und Rückmeldeabschnitt für Zu- oder Absage.',
    accentHex: '#0369a1',
    tags: ['Tagesordnung', 'Mit Rücklaufzettel'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Einladung zum Elternabend',
        `
        <div style="border-bottom:3px solid #0369a1;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0369a1;font-weight:700;">${schoolName} · Einladung</div>
          <h1 style="margin:3px 0 2px;font-size:21px;color:#0f172a;">Einladung zum Klassen-Elternabend</h1>
          <div style="font-size:11.5px;color:#475569;">Klasse: ________ &nbsp;·&nbsp; Schuljahr: ____________</div>
        </div>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>hiermit lade ich Sie herzlich zu unserem gemeinsamen Elternabend ein. Ich freue mich auf einen konstruktiven Austausch und Ihre Teilnahme.</p>
        <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:12px;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#f8fafc;width:30%;"><strong>Datum</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;">___________________</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#f8fafc;"><strong>Uhrzeit</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;">_____ Uhr bis ca. _____ Uhr</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#f8fafc;"><strong>Raum / Ort</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;">___________________</td></tr>
          </tbody>
        </table>
        <h3 style="margin:14px 0 6px;color:#0369a1;font-size:14px;">Geplante Tagesordnung</h3>
        <ol style="margin:0 0 12px;padding-left:20px;font-size:12px;line-height:1.6;">
          <li>Begrüßung und Rückblick auf den bisherigen Schuljahresverlauf</li>
          <li>Unterrichtsthemen, Klassenarbeiten &amp; Leistungsmessung</li>
          <li>Wichtige Termine (Ausflüge, Projekte, Projektwoche)</li>
          <li>Wahl der Elternvertretung (falls erforderlich)</li>
          <li>Wünsche, Anregungen und Verschiedenes</li>
        </ol>
        <p>Bitte geben Sie den ausgefüllten Rücklaufabschnitt bis spätestens <strong>_______________</strong> über Ihr Kind zurück.</p>
        <p>Mit freundlichen Grüßen<br/><strong>${teacherName}</strong></p>
        ${slip('Rückmeldung zum Elternabend', '☐ Ich/Wir nehme(n) teil (____ Person/en) &nbsp;&nbsp;&nbsp; ☐ Ich/Wir kann/können leider nicht teilnehmen.<br/>Anliegen / Thema für Punkt 5: ________________________________________________')}
        `,
        { teacherName, schoolName, accentColor: '#0369a1' }
      ),
  },
  {
    id: 'doc_tpl_elternsprechtag',
    category: 'Elternbriefe',
    title: 'Einladung zum Elterngespräch / Elternsprechtag',
    description: 'Terminvereinbarungs-Schreiben mit drei Wunschzeitfenstern zum Ankreuzen und Gesprächsschwerpunkten.',
    accentHex: '#4f46e5',
    tags: ['Terminwahl', 'Mit Rücklaufzettel'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Einladung zum Elterngespräch',
        `
        <div style="border-bottom:3px solid #4f46e5;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#4f46e5;font-weight:700;">${schoolName} · Elternsprechtag</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Einladung zum persönlichen Elterngespräch</h1>
        </div>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>gerne möchte ich mit Ihnen über die Lernentwicklung, Stärken und nächste Schritte Ihres Kindes sprechen. Ein kurzes Gespräch dauert etwa <strong>15–20 Minuten</strong>.</p>
        <h3 style="margin:12px 0 6px;color:#4f46e5;font-size:13.5px;">Vorgeschlagene Gesprächstermine</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">
          <thead>
            <tr style="background:#eef2ff;">
              <th style="border:1px solid #cbd5e1;padding:6px 8px;width:45px;">Wahl</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Datum</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Uhrzeit</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Raum</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:7px;">______________</td><td style="border:1px solid #cbd5e1;padding:7px;">_____ – _____ Uhr</td><td style="border:1px solid #cbd5e1;padding:7px;">______</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:7px;">______________</td><td style="border:1px solid #cbd5e1;padding:7px;">_____ – _____ Uhr</td><td style="border:1px solid #cbd5e1;padding:7px;">______</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:7px;">______________</td><td style="border:1px solid #cbd5e1;padding:7px;">_____ – _____ Uhr</td><td style="border:1px solid #cbd5e1;padding:7px;">______</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;"><strong>Gesprächsthemen (optional):</strong> ☐ Lernstand &amp; Noten &nbsp; ☐ Arbeits- &amp; Sozialverhalten &nbsp; ☐ Hausaufgaben &nbsp; ☐ Förderung</p>
        <p>Mit freundlichen Grüßen<br/><strong>${teacherName}</strong></p>
        ${slip('Terminrückmeldung', 'Bitte kreuzen Sie oben Ihren Wunschtermin an. Alternativvorschlag: __________________________________')}
        `,
        { teacherName, schoolName, accentColor: '#4f46e5' }
      ),
  },
  {
    id: 'doc_tpl_materialliste',
    category: 'Elternbriefe',
    title: 'Schulmaterial- & Hefte-Liste',
    description: 'Übersichtliche Checkliste für Federmäppchen, Hefte, Schnellhefter und Kunstmaterial zum Schuljahresbeginn.',
    accentHex: '#0f766e',
    tags: ['Checkliste', 'Schulstart'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Schulmaterialliste Klasse ____',
        `
        <div style="border-bottom:3px solid #0f766e;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0f766e;font-weight:700;">${schoolName} · Schuljahr ____________</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Benötigtes Schulmaterial — Klasse ____</h1>
          <div style="font-size:11.5px;color:#475569;">Bitte beschriften Sie alle Materialien außen deutlich mit dem Namen Ihres Kindes.</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
          <thead>
            <tr style="background:#f0fdfa;">
              <th style="border:1px solid #cbd5e1;padding:6px 8px;width:36px;">✓</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:28%;">Fach / Bereich</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Material / Lineatur / Farbe</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Federmäppchen</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Füller + Patronen, Bleistift (HB), Radiergummi, Spitzer, Lineal (15 cm), Buntstifte, Klebestift, Schere, Textmarker</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Deutsch</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Heft DIN A4 liniert mit Rand (Nr. 25/27), roter Umschlag + roter Schnellhefter</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Mathematik</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Heft DIN A4 kariert mit Rand (Nr. 28), blauer Umschlag + blauer Schnellhefter, Geodreieck, Zirkel</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Englisch</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Heft DIN A4 liniert + Vokabelheft, gelber Umschlag + gelber Schnellhefter</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Biologie / Sachfach</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Schnellhefter grün, Block DIN A4 kariert oder liniert</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Kunst</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Sammelmappe DIN A3, Zeichenblock DIN A3, Wasserfarbkasten, Borsten-/Haarpinsel, Malkittel, Wasserbecher</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;padding:6px;"><strong>Sport</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Turnbeutel, Sportkleidung, Hallenschuhe mit heller Sohle, Haargummi (bei langen Haaren)</td></tr>
          </tbody>
        </table>
        <div style="margin-top:14px;background:#f8fafc;border-left:4px solid #0f766e;padding:9px 12px;border-radius:6px;font-size:11.5px;">
          <strong>Hinweis:</strong> Vorhandene, gut erhaltene Materialien aus dem letzten Schuljahr dürfen selbstverständlich weiterverwendet werden!
        </div>
        <p style="margin-top:16px;font-size:12px;">Vielen Dank für Ihre Unterstützung!<br/><strong>${teacherName}</strong></p>
        `,
        { teacherName, schoolName, accentColor: '#0f766e' }
      ),
  },
  {
    id: 'doc_tpl_lernstand_hinweis',
    category: 'Elternbriefe',
    title: 'Elternhinweis: Lernstand & Klassenarbeit',
    description: 'Wertschätzende Information bei Leistungsabfall oder zur Vorbereitung auf eine bevorstehende Klassenarbeit.',
    accentHex: '#d97706',
    tags: ['Lernstand', 'Mit Rücklaufzettel'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Mitteilung zum aktuellen Lernstand',
        `
        <div style="border-bottom:3px solid #d97706;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#d97706;font-weight:700;">${schoolName} · Persönliche Mitteilung</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Hinweis zum aktuellen Lernstand</h1>
          <div style="font-size:11.5px;color:#475569;">Fach: ________________ &nbsp;·&nbsp; Kind: ______________________ &nbsp;·&nbsp; Datum: ____________</div>
        </div>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>mir liegt die positive Entwicklung Ihres Kindes sehr am Herzen. Deshalb möchte ich Sie frühzeitig über den aktuellen Leistungsstand im Fach <strong>________________</strong> informieren:</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin:12px 0;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#fffbeb;width:36%;"><strong>Was bereits gut klappt</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;height:36px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#fffbeb;"><strong>Aktuelle Baustelle / Thema</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;height:36px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#fffbeb;"><strong>Gezielter Übungstipp</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;height:36px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 10px;background:#fffbeb;"><strong>Nächster Test / Termin</strong></td><td style="border:1px solid #cbd5e1;padding:7px 10px;height:26px;"></td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;">☐ Ein kurzes Gespräch wäre hilfreich. Bitte kreuzen Sie unten an, falls Sie einen Termin wünschen.</p>
        <p>Mit freundlichen Grüßen<br/><strong>${teacherName}</strong></p>
        ${slip('Kenntnisnahme', 'Den Lernstandshinweis habe ich erhalten. &nbsp; ☐ Ich wünsche ein kurzes Rückmeldegespräch.')}
        `,
        { teacherName, schoolName, accentColor: '#d97706' }
      ),
  },
  {
    id: 'doc_tpl_foto_einverstaendnis',
    category: 'Elternbriefe',
    title: 'Foto- & Medien-Einverständniserklärung',
    description: 'Klare Einwilligung für Fotos bei Schulfesten, Projekten oder auf der Schulhomepage mit Widerrufshinweis.',
    accentHex: '#334155',
    tags: ['Einverständnis', 'Formular'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Einverständniserklärung Foto- und Medienaufnahmen',
        `
        <div style="border-bottom:3px solid #334155;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;font-weight:700;">${schoolName}</div>
          <h1 style="margin:3px 0 2px;font-size:19px;color:#0f172a;">Einverständniserklärung für Foto- &amp; Medienaufnahmen</h1>
        </div>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>im Rahmen von Unterrichtsprojekten, Klassenfahrten oder Schulfesten entstehen gelegentlich Fotos und kurze Videos. Für deren Nutzung bitten wir um Ihre Entscheidung:</p>
        <p><strong>Name des Kindes:</strong> ___________________________ &nbsp;&nbsp; <strong>Klasse:</strong> ________</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin:14px 0;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:7px;text-align:left;">Verwendungszweck</th>
              <th style="border:1px solid #cbd5e1;padding:7px;width:70px;text-align:center;">Ja</th>
              <th style="border:1px solid #cbd5e1;padding:7px;width:70px;text-align:center;">Nein</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;">Schulinterne Nutzung (z. B. Aushang im Klassenzimmer, Jahrbuch)</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;">Veröffentlichung auf der offiziellen Schulhomepage (ohne Namensnennung)</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;">Presseberichte / lokale Zeitung (z. B. bei Projekten &amp; Wettbewerben)</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
          </tbody>
        </table>
        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:10px 12px;font-size:11px;color:#334155;">
          <strong>Hinweis:</strong> Die Einwilligung ist freiwillig und kann jederzeit schriftlich für die Zukunft widerrufen werden. Aus einer Ablehnung entstehen Ihrem Kind keinerlei Nachteile.
        </div>
        <p style="margin-top:24px;font-size:12px;">Ort, Datum: _______________________ &nbsp;&nbsp;&nbsp;&nbsp; Unterschrift Erziehungsberechtigte: ___________________________</p>
        `,
        { teacherName, schoolName, accentColor: '#334155', headerStyle: 'plain' }
      ),
  },

  /* ===================== AUSFLÜGE & AKTIONEN ===================== */
  {
    id: 'doc_tpl_ausflug',
    category: 'Ausflüge & Aktionen',
    title: 'Elternbrief: Wandertag / Tagesausflug',
    description: 'Komplettes Ausflugsschreiben mit Treffpunkt, Rückkehr, Kosten, Verpflegung, Kleiderhinweis und Einverständnis.',
    accentHex: '#059669',
    tags: ['Mit Einverständnis', 'A4 Hoch'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Elternbrief — Wandertag / Tagesausflug',
        `
        <div style="border-bottom:3px solid #059669;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#059669;font-weight:700;">${schoolName} · Klassenaktion</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Information &amp; Einverständnis: Tagesausflug</h1>
        </div>
        <p>Liebe Eltern und Erziehungsberechtigte,</p>
        <p>unsere Klasse <strong>________</strong> unternimmt einen gemeinsamen Ausflug! Hier alle wichtigen Informationen im Überblick:</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin:12px 0;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;width:32%;"><strong>Ausflugsziel</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;"><strong>Datum</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;"><strong>Treffpunkt &amp; Abfahrt</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;"><strong>Voraussichtliche Rückkehr</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;"><strong>Kostenbeitrag</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;">_____ € (bitte passend bis _____________ abgeben)</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 10px;background:#ecfdf5;"><strong>Mitbringen / Kleidung</strong></td><td style="border:1px solid #cbd5e1;padding:6px 10px;">Wetterfeste Kleidung, festes Schuhwerk, Rucksack, Vesper &amp; ausreichend Trinken</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;">Bitte denken Sie daran, uns Allergien oder benötigte Medikamente vorab kurz mitzuteilen.</p>
        <p>Herzliche Grüße<br/><strong>${teacherName}</strong></p>
        ${slip('Einverständniserklärung zum Ausflug', 'Ich bin damit einverstanden, dass mein Kind am genannten Ausflug teilnimmt. &nbsp; ☐ Den Kostenbeitrag von _____ € habe ich beigefügt.<br/>Wichtige Hinweise (z. B. Allergien): ________________________________________________')}
        `,
        { teacherName, schoolName, accentColor: '#059669' }
      ),
  },
  {
    id: 'doc_tpl_klassenfahrt_packliste',
    category: 'Ausflüge & Aktionen',
    title: 'Klassenfahrt-Info & Packliste',
    description: 'Fertige Packliste zum Abhaken (Kleidung, Hygiene, Unterlagen, Sonstiges) für mehrtägige Fahrten.',
    accentHex: '#047857',
    tags: ['Packliste', 'Checkliste'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Packliste für unsere Klassenfahrt',
        `
        <div style="border-bottom:3px solid #047857;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#047857;font-weight:700;">${schoolName} · Klassenfahrt</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Checkliste &amp; Packliste für die Klassenfahrt</h1>
          <div style="font-size:11.5px;color:#475569;">Ziel: __________________ &nbsp;·&nbsp; Zeitraum: __________________ &nbsp;·&nbsp; Lehrkraft: ${teacherName}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:11.5px;">
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px;">
            <h3 style="margin:0 0 6px;color:#047857;font-size:13px;">Wichtige Unterlagen</h3>
            <p style="margin:3px 0;">☐ Krankenkassenkarte (Kopie / Original)</p>
            <p style="margin:3px 0;">☐ Impfpass (Kopie)</p>
            <p style="margin:3px 0;">☐ Ggf. Schülerausweis</p>
            <p style="margin:3px 0;">☐ Taschengeld (max. _____ €)</p>
            <p style="margin:3px 0;">☐ Medikamente (mit Dosierungshinweis)</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px;">
            <h3 style="margin:0 0 6px;color:#047857;font-size:13px;">Kleidung &amp; Schuhe</h3>
            <p style="margin:3px 0;">☐ Unterwäsche &amp; Socken (genug Tage)</p>
            <p style="margin:3px 0;">☐ T-Shirts &amp; Pullover</p>
            <p style="margin:3px 0;">☐ Bequeme Hosen / kurze Hose</p>
            <p style="margin:3px 0;">☐ Regenjacke &amp; warme Jacke</p>
            <p style="margin:3px 0;">☐ Schlafanzug, Hausschuhe, feste Schuhe</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px;">
            <h3 style="margin:0 0 6px;color:#047857;font-size:13px;">Hygiene &amp; Bad</h3>
            <p style="margin:3px 0;">☐ Zahnbürste &amp; Zahnpasta</p>
            <p style="margin:3px 0;">☐ Duschgel, Shampoo, Bürste</p>
            <p style="margin:3px 0;">☐ 2 Handtücher (klein &amp; groß)</p>
            <p style="margin:3px 0;">☐ Taschentücher &amp; Sonnencreme</p>
            <p style="margin:3px 0;">☐ Beutel für Schmutzwäsche</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px;">
            <h3 style="margin:0 0 6px;color:#047857;font-size:13px;">Tagesrucksack &amp; Extras</h3>
            <p style="margin:3px 0;">☐ Kleiner Rucksack für Ausflüge</p>
            <p style="margin:3px 0;">☐ Nachfüllbare Trinkflasche &amp; Brotdose</p>
            <p style="margin:3px 0;">☐ Buch / Kartenspiel für die Fahrt</p>
            <p style="margin:3px 0;">☐ Kleine Taschenlampe (optional)</p>
            <p style="margin:3px 0;">☐ Stift &amp; kleines Notizheft</p>
          </div>
        </div>
        <div style="margin-top:14px;background:#ecfdf5;border-left:4px solid #047857;padding:9px 12px;border-radius:6px;font-size:11.5px;">
          <strong>Bitte zu Hause lassen:</strong> Teure Elektronik, Energiespar-/Energy-Drinks und übermäßig viele Süßigkeiten. Bitte Koffer und Jacke mit dem Namen beschriften!
        </div>
        `,
        { teacherName, schoolName, accentColor: '#047857' }
      ),
  },
  {
    id: 'doc_tpl_aktionstag',
    category: 'Ausflüge & Aktionen',
    title: 'Einladung zum Projekt- / Schulfest-Tag',
    description: 'Freundlicher Aushang oder Elternbrief für Projektwoche, Vorlesetag, Basar oder Klassenfest mit Mitbring-Liste.',
    accentHex: '#db2777',
    tags: ['Projekt', 'Elternhilfe'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Einladung zum Projekt- & Aktionstag',
        `
        <div style="border-bottom:3px solid #db2777;padding-bottom:8px;margin-bottom:14px;text-align:center;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#db2777;font-weight:700;">${schoolName}</div>
          <h1 style="margin:4px 0;font-size:24px;color:#0f172a;">Herzliche Einladung zum Aktionstag!</h1>
          <div style="font-size:12.5px;color:#475569;">Thema: <strong>______________________________</strong></div>
        </div>
        <p style="text-align:center;font-size:13px;">Wann: <strong>__________________</strong> &nbsp;·&nbsp; Uhrzeit: <strong>_____ – _____ Uhr</strong> &nbsp;·&nbsp; Ort: <strong>__________________</strong></p>
        <p>Liebe Eltern, Familien und Freunde unserer Klasse,</p>
        <p>wir laden Sie herzlich ein, gemeinsam mit uns einen tollen Tag zu erleben! Die Schülerinnen und Schüler haben in den letzten Wochen fleißig vorbereitet, gebastelt und geübt.</p>
        <div style="background:#fdf2f8;border:1px solid #fbcfe8;border-radius:8px;padding:10px 14px;margin:12px 0;font-size:12px;">
          <p style="margin:0 0 4px;"><strong>Das erwartet Sie:</strong></p>
          <ul style="margin:0;padding-left:18px;">
            <li>Programmpunkt 1: ___________________________</li>
            <li>Programmpunkt 2: ___________________________</li>
            <li>Programmpunkt 3: ___________________________</li>
          </ul>
        </div>
        <p>Wir freuen uns sehr über zahlreiche Besucherinnen und Besucher!<br/><strong>${teacherName} und die Klasse ________</strong></p>
        ${slip('Helfer- & Buffet-Rückmeldung (freiwillig)', '☐ Ich bringe etwas fürs Buffet mit: _____________________ &nbsp;&nbsp; ☐ Ich helfe beim Auf-/Abbau mit.')}
        `,
        { teacherName, schoolName, accentColor: '#db2777' }
      ),
  },

  /* ===================== PRÄSENTATIONSVORBEREITUNG ===================== */
  {
    id: 'doc_tpl_referat_planer',
    category: 'Präsentationsvorbereitung',
    title: 'Referat- & Präsentations-Planungsbogen',
    description: 'Schritt-für-Schritt-Vorlage für Schülerinnen und Schüler: Thema, Leitfrage, Gliederung, Medien und Quellen.',
    accentHex: '#7c3aed',
    tags: ['Planung', 'Für Schüler'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Planungsbogen: Meine Präsentation',
        `
        <div style="border-bottom:3px solid #7c3aed;padding-bottom:8px;margin-bottom:12px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#7c3aed;font-weight:700;">Präsentationsvorbereitung · ${schoolName}</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Planungsbogen für mein Referat</h1>
          <div style="font-size:11.5px;color:#475569;">Name(n): ________________________ &nbsp;·&nbsp; Fach: ____________ &nbsp;·&nbsp; Termin: ____________ &nbsp;·&nbsp; Dauer: ____ Min.</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 9px;background:#f5f3ff;width:28%;"><strong>1. Mein Thema</strong></td><td style="border:1px solid #cbd5e1;padding:7px 9px;height:28px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px 9px;background:#f5f3ff;"><strong>2. Leitfrage</strong><br/><span style="font-size:10px;color:#64748b;">Was sollen alle am Ende wissen?</span></td><td style="border:1px solid #cbd5e1;padding:7px 9px;height:38px;"></td></tr>
          </tbody>
        </table>
        <h3 style="margin:10px 0 5px;color:#7c3aed;font-size:13.5px;">3. Aufbau &amp; Zeitplanung</h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
          <thead>
            <tr style="background:#f5f3ff;">
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;width:24%;">Teil</th>
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">Stichworte / Inhalt</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:15%;text-align:center;">Zeit</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Einstieg</strong><br/><span style="font-size:10px;color:#64748b;">Frage, Bild, Quiz</span></td><td style="border:1px solid #cbd5e1;padding:7px;height:46px;"></td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">____ Min.</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Hauptteil 1</strong></td><td style="border:1px solid #cbd5e1;padding:7px;height:46px;"></td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">____ Min.</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Hauptteil 2</strong></td><td style="border:1px solid #cbd5e1;padding:7px;height:46px;"></td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">____ Min.</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Schluss &amp; Fazit</strong><br/><span style="font-size:10px;color:#64748b;">Fragerunde</span></td><td style="border:1px solid #cbd5e1;padding:7px;height:44px;"></td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">____ Min.</td></tr>
          </tbody>
        </table>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:11.5px;">
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:9px;">
            <strong style="color:#7c3aed;">4. Verwendete Medien:</strong><br/>
            ☐ Plakat &nbsp; ☐ PowerPoint/Folien &nbsp; ☐ Handout<br/>
            ☐ Tafelbild &nbsp; ☐ Anschauungsstück &nbsp; ☐ Quiz
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:6px;padding:9px;">
            <strong style="color:#7c3aed;">5. Meine Quellen (mind. 2):</strong><br/>
            1. ______________________________<br/>
            2. ______________________________
          </div>
        </div>
        `,
        { teacherName, schoolName, accentColor: '#7c3aed' }
      ),
  },
  {
    id: 'doc_tpl_karteikarten',
    category: 'Präsentationsvorbereitung',
    title: 'Vortrags-Karteikarten (4× auf A4)',
    description: 'Vier nummerierte Moderationskarten zum Ausschneiden — mit Stichwortbereich und Tipp für freies Sprechen.',
    accentHex: '#6d28d9',
    tags: ['Ausschneidbar', 'A4 Quer'],
    orientation: 'landscape',
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Vortrags-Karteikarten (4× auf A4)',
        `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:11px;color:#64748b;">
          <strong>Karteikarten für meinen Vortrag — Nur Stichworte schreiben, keine ganzen Sätze!</strong>
          <span>✂ Entlang der gestrichelten Linien ausschneiden</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${[1, 2, 3, 4]
            .map(
              (n) => `
            <div style="border:2px dashed #6d28d9;border-radius:8px;padding:12px;height:265px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;justify-content:space-between;border-bottom:1.5px solid #cbd5e1;padding-bottom:4px;margin-bottom:8px;">
                  <strong style="color:#6d28d9;font-size:12px;">KARTE ${n} / 4</strong>
                  <span style="font-size:11px;color:#64748b;">Abschnitt: _______________</span>
                </div>
                ${Array.from({ length: 7 })
                  .map(() => `<div style="border-bottom:1px solid #e2e8f0;height:24px;"></div>`)
                  .join('')}
              </div>
              <div style="font-size:10px;color:#64748b;display:flex;justify-content:space-between;">
                <span>☐ Folie / Bild zeigen</span>
                <span>☐ Blickkontakt &amp; Pause!</span>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        `,
        {
          teacherName,
          schoolName,
          accentColor: '#6d28d9',
          orientation: 'landscape',
          headerStyle: 'plain',
          margins: 12,
        }
      ),
  },
  {
    id: 'doc_tpl_folien_storyboard',
    category: 'Präsentationsvorbereitung',
    title: 'Folien-Storyboard / PowerPoint-Planer',
    description: 'Sechs leere Folien-Skizzenfelder (16:9-Stil) mit Notizbereich, um eine Präsentation vorab auf Papier zu planen.',
    accentHex: '#2563eb',
    tags: ['Storyboard', 'A4 Quer'],
    orientation: 'landscape',
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Folien-Storyboard (Präsentationsplaner)',
        `
        <div style="border-bottom:2.5px solid #2563eb;padding-bottom:5px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:baseline;">
          <h1 style="margin:0;font-size:17px;color:#0f172a;">Folien-Storyboard: Mein Thema _____________________</h1>
          <span style="font-size:11px;color:#475569;">Name: ____________________ &nbsp;·&nbsp; Klasse: ______</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          ${[
            'Titelfolie',
            'Einstieg / Frage',
            'Hauptpunkt 1',
            'Hauptpunkt 2',
            'Beispiel / Bild',
            'Fazit & Quellen',
          ]
            .map(
              (label, idx) => `
            <div style="border:1.5px solid #94a3b8;border-radius:6px;overflow:hidden;">
              <div style="background:#eff6ff;border-bottom:1px solid #cbd5e1;padding:4px 8px;font-size:10.5px;font-weight:700;color:#1d4ed8;">
                Folie ${idx + 1}: ${label}
              </div>
              <div style="height:125px;padding:6px;border-bottom:1px dashed #cbd5e1;font-size:9.5px;color:#94a3b8;">
                Überschrift, max. 3 Stichworte &amp; Bild-Skizze…
              </div>
              <div style="height:68px;padding:6px;background:#f8fafc;font-size:9.5px;color:#64748b;">
                <strong>Was ich dazu sage:</strong>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        `,
        {
          teacherName,
          schoolName,
          accentColor: '#2563eb',
          orientation: 'landscape',
          headerStyle: 'plain',
          margins: 12,
        }
      ),
  },
  {
    id: 'doc_tpl_handout',
    category: 'Präsentationsvorbereitung',
    title: 'Handout-Vorlage für Schülervorträge',
    description: 'Kompaktes 1-Seiten-Thesenpapier mit Kopfzeile, Merksatz, 3 Hauptpunkten, Mini-Quiz und Quellenangabe.',
    accentHex: '#0284c7',
    tags: ['Handout', '1 Seite'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Handout zum Referat',
        `
        <div style="border-bottom:3px solid #0284c7;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0284c7;font-weight:700;">Handout · Fach: ____________ · Klasse: ______</div>
          <h1 style="margin:3px 0 2px;font-size:22px;color:#0f172a;">[Titel deines Referats eintragen]</h1>
          <div style="font-size:11.5px;color:#475569;">Von: _______________________ &nbsp;·&nbsp; Datum: _______________</div>
        </div>
        <div style="background:#f0f9ff;border-left:4px solid #0284c7;padding:10px 12px;border-radius:6px;margin-bottom:14px;">
          <strong style="color:#0284c7;font-size:11px;text-transform:uppercase;">Das Wichtigste in einem Satz:</strong>
          <p style="margin:4px 0 0;font-size:12px;">[Schreibe hier deine zentrale Aussage / Antwort auf die Leitfrage.]</p>
        </div>
        <h3 style="margin:10px 0 4px;font-size:14px;color:#0f172a;">1. Wichtige Grundlagen</h3>
        <ul style="margin:0 0 10px;padding-left:18px;font-size:12px;">
          <li>Stichpunkt / Erklärung …</li>
          <li>Stichpunkt / Erklärung …</li>
        </ul>
        <h3 style="margin:10px 0 4px;font-size:14px;color:#0f172a;">2. Besonderheiten / Beispiele</h3>
        <ul style="margin:0 0 10px;padding-left:18px;font-size:12px;">
          <li>Beispiel 1: …</li>
          <li>Beispiel 2: …</li>
        </ul>
        <h3 style="margin:10px 0 4px;font-size:14px;color:#0f172a;">3. Wichtige Fachbegriffe</h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;width:30%;background:#f8fafc;"><strong>Begriff 1</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Kurze Erklärung …</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px;background:#f8fafc;"><strong>Begriff 2</strong></td><td style="border:1px solid #cbd5e1;padding:6px;">Kurze Erklärung …</td></tr>
          </tbody>
        </table>
        <div style="border:1.5px dashed #64748b;border-radius:6px;padding:9px 12px;font-size:11.5px;">
          <strong>Mini-Check (Kannst du es beantworten?):</strong><br/>
          1. _________________________________________________________<br/>
          2. _________________________________________________________
        </div>
        <p style="margin-top:12px;font-size:10.5px;color:#64748b;"><strong>Quellen:</strong> [Buch / Internetseite mit Datum angeben]</p>
        `,
        { teacherName, schoolName, accentColor: '#0284c7' }
      ),
  },
  {
    id: 'doc_tpl_praes_checkliste',
    category: 'Präsentationsvorbereitung',
    title: 'Checkliste: Sicher präsentieren',
    description: 'Schülerfreundliche Abhakliste für Inhalt, Gestaltung, freies Sprechen, Körpersprache und Technik-Check.',
    accentHex: '#0d9488',
    tags: ['Checkliste', 'Tipps'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Checkliste vor der Präsentation',
        `
        <div style="border-bottom:3px solid #0d9488;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0d9488;font-weight:700;">Methodentraining · ${schoolName}</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Checkliste: Bin ich bereit für meinen Vortrag?</h1>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:12px;">
          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:11px;">
            <h3 style="margin:0 0 6px;color:#0d9488;font-size:13.5px;">1. Inhalt &amp; Aufbau</h3>
            <p style="margin:4px 0;">☐ Ich habe einen klaren Einstieg, Hauptteil &amp; Schluss.</p>
            <p style="margin:4px 0;">☐ Meine Infos stimmen und stammen aus mind. 2 Quellen.</p>
            <p style="margin:4px 0;">☐ Ich erkläre alle schwierigen Fachwörter einfach.</p>
            <p style="margin:4px 0;">☐ Meine Quellen sind auf der letzten Folie genannt.</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:11px;">
            <h3 style="margin:0 0 6px;color:#0d9488;font-size:13.5px;">2. Folien / Plakat</h3>
            <p style="margin:4px 0;">☐ Schrift ist groß genug für die letzte Reihe.</p>
            <p style="margin:4px 0;">☐ Nur kurze Stichworte — keine langen Textblöcke.</p>
            <p style="margin:4px 0;">☐ Bilder passen zum Thema und sind scharf.</p>
            <p style="margin:4px 0;">☐ Rechtschreibung habe ich noch einmal geprüft.</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:11px;">
            <h3 style="margin:0 0 6px;color:#0d9488;font-size:13.5px;">3. Vortrag &amp; Sprache</h3>
            <p style="margin:4px 0;">☐ Ich habe den Vortrag laut und mit Stoppuhr geübt.</p>
            <p style="margin:4px 0;">☐ Ich nutze Stichwort-Karteikarten (nicht ablesen!).</p>
            <p style="margin:4px 0;">☐ Ich spreche laut, deutlich und nicht zu schnell.</p>
            <p style="margin:4px 0;">☐ Ich schaue die Klasse an (Blickkontakt).</p>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:11px;">
            <h3 style="margin:0 0 6px;color:#0d9488;font-size:13.5px;">4. Technik &amp; Organisation</h3>
            <p style="margin:4px 0;">☐ Datei doppelt gesichert (USB-Stick / Cloud).</p>
            <p style="margin:4px 0;">☐ Handouts in Klassenstärke kopiert.</p>
            <p style="margin:4px 0;">☐ Anschauungsmaterial / Stifte liegen bereit.</p>
            <p style="margin:4px 0;">☐ Zeitrahmen passt (ca. _____ Minuten).</p>
          </div>
        </div>
        <div style="margin-top:14px;background:#f0fdfa;border-left:4px solid #0d9488;padding:10px 12px;border-radius:6px;font-size:12px;">
          <strong>Mein persönlicher Tipp für heute:</strong> _______________________________________________________
        </div>
        `,
        { teacherName, schoolName, accentColor: '#0d9488' }
      ),
  },

  /* ===================== REFERAT & FEEDBACK ===================== */
  {
    id: 'doc_tpl_gruppenprojekt',
    category: 'Referat & Feedback',
    title: 'Gruppenprojekt: Aufgaben & Rollenverteilung',
    description: 'Planungsblatt für Teamarbeiten mit Rollen (Leitung, Zeitwächter, Material, Schriftführer) und Meilensteinen.',
    accentHex: '#ea580c',
    tags: ['Gruppenarbeit', 'Projekt'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Gruppenprojekt — Aufgaben & Rollen',
        `
        <div style="border-bottom:3px solid #ea580c;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#ea580c;font-weight:700;">Teamarbeit · ${schoolName}</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Unser Gruppenprojekt: _______________________</h1>
          <div style="font-size:11.5px;color:#475569;">Fach: ____________ &nbsp;·&nbsp; Klasse: ______ &nbsp;·&nbsp; Abgabe / Präsentation: ____________</div>
        </div>
        <h3 style="margin:8px 0 5px;color:#ea580c;font-size:13.5px;">Team &amp; feste Rollen</h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:14px;">
          <thead>
            <tr style="background:#fff7ed;">
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;width:28%;">Name</th>
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;width:24%;">Rolle im Team</th>
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">Konkrete Aufgabe</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:16%;text-align:center;">Erledigt</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;">Teamleitung</td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;">Zeitwächter/in</td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;">Material &amp; Design</td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;">Schriftführer/in</td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">☐</td></tr>
          </tbody>
        </table>
        <h3 style="margin:8px 0 5px;color:#ea580c;font-size:13.5px;">Unsere Team-Regeln</h3>
        <p style="font-size:12px;">☐ Alle hören einander zu &nbsp; ☐ Jede/r hält Absprachen ein &nbsp; ☐ Wir helfen uns gegenseitig &nbsp; ☐ Wir arbeiten leise &amp; konzentriert</p>
        <h3 style="margin:12px 0 5px;color:#ea580c;font-size:13.5px;">Zwischenziele (Meilensteine)</h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;width:24%;"><strong>Stunde 1–2</strong></td><td style="border:1px solid #cbd5e1;padding:7px;height:30px;">Recherche &amp; Ideen sammeln</td><td style="border:1px solid #cbd5e1;padding:7px;width:12%;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Stunde 3–4</strong></td><td style="border:1px solid #cbd5e1;padding:7px;height:30px;">Plakat / Folien erstellen</td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">☐</td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;"><strong>Stunde 5</strong></td><td style="border:1px solid #cbd5e1;padding:7px;height:30px;">Vortrag gemeinsam proben</td><td style="border:1px solid #cbd5e1;padding:7px;text-align:center;">☐</td></tr>
          </tbody>
        </table>
        `,
        { teacherName, schoolName, accentColor: '#ea580c' }
      ),
  },
  {
    id: 'doc_tpl_feedback_sterne',
    category: 'Referat & Feedback',
    title: 'Feedbackbogen „Zwei Sterne & ein Wunsch“ (2× A4)',
    description: 'Zwei wertschätzende Rückmeldebögen auf einem A4-Blatt zum Durchschneiden für Mitschüler-Feedback nach Vorträgen.',
    accentHex: '#ca8a04',
    tags: ['2× auf A4', 'Peer-Feedback'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Feedbackbogen — Zwei Sterne & ein Wunsch',
        `
        ${[1, 2]
          .map(
            (n) => `
          <div style="border:2px solid #eab308;border-radius:10px;padding:14px 16px;margin-bottom:${n === 1 ? '18px' : '0'};">
            <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #fde047;padding-bottom:5px;margin-bottom:10px;">
              <strong style="font-size:15px;color:#854d0e;">★ ★ Feedback: Zwei Sterne &amp; ein Wunsch</strong>
              <span style="font-size:11px;color:#64748b;">Vortrag von: ___________________</span>
            </div>
            <p style="margin:6px 0 3px;font-size:12px;"><strong>★ 1. Stern — Das hat mir richtig gut gefallen:</strong></p>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <p style="margin:10px 0 3px;font-size:12px;"><strong>★ 2. Stern — Das war besonders verständlich / interessant:</strong></p>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <p style="margin:10px 0 3px;font-size:12px;"><strong>Wunsch — Mein Tipp für das nächste Mal:</strong></p>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <div style="border-bottom:1px solid #94a3b8;height:22px;"></div>
            <div style="margin-top:8px;font-size:11px;color:#475569;display:flex;justify-content:space-between;">
              <span>Kurz-Check: ☐ Laut genug &nbsp; ☐ Blickkontakt &nbsp; ☐ Gutes Tempo</span>
              <span>Von: ________________</span>
            </div>
          </div>
          ${n === 1 ? '<div style="border-top:2px dashed #94a3b8;margin:0 0 18px;text-align:center;font-size:10px;color:#64748b;padding-top:3px;">✂ Hier durchschneiden</div>' : ''}
        `
          )
          .join('')}
        `,
        { teacherName, schoolName, accentColor: '#ca8a04', headerStyle: 'plain' }
      ),
  },
  {
    id: 'doc_tpl_bewertung_referat',
    category: 'Referat & Feedback',
    title: 'Bewertungsbogen Referat & Präsentation',
    description: 'Transparenter Bewertungsbogen mit Punkten für Inhalt, Struktur, Vortragsweise, Medien und Zeitmanagement.',
    accentHex: '#1e293b',
    tags: ['Bewertung', 'Notenraster'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Bewertungsbogen Referat / Präsentation',
        `
        <div style="border-bottom:3px solid #1e293b;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;font-weight:700;">${schoolName} · Leistungsbewertung</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Bewertungsbogen: Referat / Präsentation</h1>
          <div style="font-size:11.5px;color:#334155;">Name: _______________________ &nbsp;·&nbsp; Klasse: ______ &nbsp;·&nbsp; Thema: _______________________ &nbsp;·&nbsp; Datum: ____________</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:7px;text-align:left;width:28%;">Kriterium</th>
              <th style="border:1px solid #cbd5e1;padding:7px;text-align:left;">Beobachtung / Kommentar</th>
              <th style="border:1px solid #cbd5e1;padding:7px;width:11%;text-align:center;">Max.</th>
              <th style="border:1px solid #cbd5e1;padding:7px;width:11%;text-align:center;">Erreicht</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Fachlicher Inhalt</strong><br/><span style="font-size:10px;color:#64748b;">Richtigkeit, Tiefe, Quellen</span></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">10</td><td style="border:1px solid #cbd5e1;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Aufbau &amp; Roter Faden</strong><br/><span style="font-size:10px;color:#64748b;">Einstieg, Hauptteil, Fazit</span></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">6</td><td style="border:1px solid #cbd5e1;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Vortragsweise</strong><br/><span style="font-size:10px;color:#64748b;">Freies Sprechen, Lautstärke, Blickkontakt</span></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">8</td><td style="border:1px solid #cbd5e1;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Medien / Visualisierung</strong><br/><span style="font-size:10px;color:#64748b;">Folien, Plakat, Handout</span></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">6</td><td style="border:1px solid #cbd5e1;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Zeitmanagement &amp; Fragen</strong></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;text-align:center;">4</td><td style="border:1px solid #cbd5e1;"></td></tr>
            <tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Gesamtergebnis</strong></td><td style="border:1px solid #cbd5e1;padding:8px;"><strong>Note: __________</strong></td><td style="border:1px solid #cbd5e1;text-align:center;"><strong>34</strong></td><td style="border:1px solid #cbd5e1;"></td></tr>
          </tbody>
        </table>
        <p style="margin-top:14px;font-size:12px;"><strong>Gesamtrückmeldung / Stärken &amp; Tipp:</strong></p>
        <div style="border:1px solid #cbd5e1;border-radius:6px;height:78px;padding:8px;"></div>
        <p style="margin-top:20px;font-size:11.5px;">Unterschrift Lehrkraft (${teacherName}): ___________________ &nbsp;&nbsp;&nbsp;&nbsp; Gesehen (Erziehungsberechtigte): ___________________</p>
        `,
        { teacherName, schoolName, accentColor: '#1e293b' }
      ),
  },

  /* ===================== KLASSENLEITUNG & PROTOKOLLE ===================== */
  {
    id: 'doc_tpl_klassenrat',
    category: 'Klassenleitung & Protokolle',
    title: 'Klassenrats-Protokoll',
    description: 'Einfaches Protokoll für die Klassenlehrerstunde mit Vorsitz, Regel-Check, Themen, Abstimmung und Aufgaben.',
    accentHex: '#0284c7',
    tags: ['Protokoll', 'Klassenrat'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Protokoll — Klassenrat',
        `
        <div style="border-bottom:3px solid #0284c7;padding-bottom:8px;margin-bottom:12px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#0284c7;font-weight:700;">${schoolName} · Klassenlehrerstunde</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Protokoll des Klassenrats</h1>
          <div style="font-size:11.5px;color:#475569;">Klasse: ______ &nbsp;·&nbsp; Datum: ____________ &nbsp;·&nbsp; Leitung: ________________ &nbsp;·&nbsp; Protokoll: ________________</div>
        </div>
        <div style="background:#f0f9ff;border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:11.5px;">
          <strong>Stimmung / Lob-Runde:</strong> Was lief diese Woche besonders gut in unserer Klasse?
          <div style="border-bottom:1px solid #cbd5e1;height:22px;"></div>
        </div>
        <h3 style="margin:8px 0 5px;color:#0284c7;font-size:13.5px;">Besprochene Themen &amp; Beschlüsse</h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:6px;width:28%;text-align:left;">Anliegen / Thema</th>
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">Beschluss / Lösung</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:20%;text-align:left;">Wer? / Bis wann?</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;height:54px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;height:54px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:8px;height:54px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td><td style="border:1px solid #cbd5e1;padding:8px;"></td></tr>
          </tbody>
        </table>
        <p style="margin-top:14px;font-size:12px;"><strong>Nächster Klassenrat am:</strong> __________________ &nbsp;·&nbsp; <strong>Kontrolle alter Beschlüsse:</strong> ☐ Alle erledigt &nbsp; ☐ Teilweise</p>
        `,
        { teacherName, schoolName, accentColor: '#0284c7' }
      ),
  },
  {
    id: 'doc_tpl_gespraechsprotokoll',
    category: 'Klassenleitung & Protokolle',
    title: 'Gesprächsprotokoll (Beratung / Elterngespräch)',
    description: 'Sachliches Dokumentationsformular für Förder-, Lernentwicklungs- oder Elterngespräche mit Vereinbarungen.',
    accentHex: '#475569',
    tags: ['Dokumentation', 'Protokoll'],
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Gesprächsprotokoll',
        `
        <div style="border-bottom:3px solid #475569;padding-bottom:8px;margin-bottom:14px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;font-weight:700;">${schoolName} · Vertraulich</div>
          <h1 style="margin:3px 0 2px;font-size:20px;color:#0f172a;">Gesprächsprotokoll</h1>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 9px;background:#f8fafc;width:28%;"><strong>Datum / Uhrzeit</strong></td><td style="border:1px solid #cbd5e1;padding:6px 9px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 9px;background:#f8fafc;"><strong>Schüler/in &amp; Klasse</strong></td><td style="border:1px solid #cbd5e1;padding:6px 9px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 9px;background:#f8fafc;"><strong>Gesprächsteilnehmer/innen</strong></td><td style="border:1px solid #cbd5e1;padding:6px 9px;">${teacherName}, </td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:6px 9px;background:#f8fafc;"><strong>Anlass des Gesprächs</strong></td><td style="border:1px solid #cbd5e1;padding:6px 9px;"></td></tr>
          </tbody>
        </table>
        <p style="margin:8px 0 4px;font-size:12px;"><strong>Wichtige Gesprächsinhalte / Beobachtungen:</strong></p>
        <div style="border:1px solid #cbd5e1;border-radius:6px;height:110px;padding:8px;"></div>
        <p style="margin:12px 0 4px;font-size:12px;"><strong>Getroffene Vereinbarungen &amp; nächste Schritte:</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">Maßnahme / Ziel</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:24%;text-align:left;">Verantwortlich</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:18%;text-align:left;">Bis / Prüfung</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;height:36px;"></td><td style="border:1px solid #cbd5e1;padding:7px;"></td><td style="border:1px solid #cbd5e1;padding:7px;"></td></tr>
            <tr><td style="border:1px solid #cbd5e1;padding:7px;height:36px;"></td><td style="border:1px solid #cbd5e1;padding:7px;"></td><td style="border:1px solid #cbd5e1;padding:7px;"></td></tr>
          </tbody>
        </table>
        <p style="margin-top:24px;font-size:11.5px;">Lehrkraft: _____________________ &nbsp;&nbsp;&nbsp;&nbsp; Erziehungsberechtigte: _____________________ &nbsp;&nbsp;&nbsp;&nbsp; ggf. Schüler/in: _____________________</p>
        `,
        { teacherName, schoolName, accentColor: '#475569', headerStyle: 'plain' }
      ),
  },
  {
    id: 'doc_tpl_lob_urkunde',
    category: 'Klassenleitung & Protokolle',
    title: 'Urkunde & Lob-Brief für besondere Leistungen',
    description: 'Schmuckvolle Urkunde mit Doppelrahmen für Lernfortschritt, Hilfsbereitschaft, Projekt- oder Wettbewerbserfolge.',
    accentHex: '#b45309',
    tags: ['Urkunde', 'Doppelrahmen'],
    orientation: 'landscape',
    buildDocument: (teacherName, schoolName) =>
      makeDoc(
        'Urkunde — Besondere Leistung',
        `
        <div style="text-align:center;padding:24px 20px;">
          <div style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#b45309;font-weight:700;">${schoolName}</div>
          <h1 style="font-size:44px;margin:10px 0 6px;color:#0f172a;letter-spacing:0.06em;">URKUNDE</h1>
          <div style="width:120px;height:3px;background:#d97706;margin:0 auto 20px;"></div>
          <p style="font-size:15px;color:#475569;margin:0;">Hiermit wird</p>
          <p style="font-size:30px;font-weight:700;color:#b45309;margin:10px 0;border-bottom:2px solid #cbd5e1;display:inline-block;padding:0 36px 4px;">[Vor- und Nachname]</p>
          <p style="font-size:14px;color:#334155;margin:14px auto;max-width:560px;line-height:1.6;">
            für besondere Leistungen, großen Einsatz und vorbildliches Engagement in der Klasse <strong>________</strong><br/>
            im Bereich <strong>______________________________________</strong><br/>
            herzlich ausgezeichnet. Weiter so!
          </p>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;padding:0 30px;font-size:12.5px;color:#334155;">
            <div style="text-align:center;">
              <div style="border-top:1px solid #475569;width:190px;padding-top:5px;">Ort, Datum</div>
            </div>
            <div style="width:68px;height:68px;border:2px dashed #b45309;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#b45309;font-weight:700;">SCHUL-<br/>SIEGEL</div>
            <div style="text-align:center;">
              <div style="border-top:1px solid #475569;width:190px;padding-top:5px;">${teacherName}</div>
            </div>
          </div>
        </div>
        `,
        {
          teacherName,
          schoolName,
          accentColor: '#b45309',
          orientation: 'landscape',
          borderStyle: 'double',
          headerStyle: 'plain',
          margins: 14,
        }
      ),
  },
];

export function printDocumentTemplate(doc: DocumentProject): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const idoc = iframe.contentWindow?.document;
  if (!idoc) {
    document.body.removeChild(iframe);
    return;
  }
  const landscape = doc.orientation === 'landscape';
  const m = doc.marginsMm;
  const borderCss =
    doc.borderStyle === 'double'
      ? `border: 4pt double ${doc.accentColor || '#334155'}; padding: 6mm;`
      : doc.borderStyle === 'thin'
        ? `border: 1pt solid ${doc.accentColor || '#334155'}; padding: 6mm;`
        : '';

  const pageHtml = doc.pages.map((p) => p.html).join('<div style="page-break-after:always;"></div>');
  idoc.open();
  idoc.write(`<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>${doc.title.replace(/</g, '&lt;')}</title>
<style>
  @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body {
    margin: 0; padding: 0;
    font-family: "Inter", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    color: #0f172a; background: #ffffff; font-size: 10.5pt; line-height: 1.45;
  }
  .doc-sheet {
    width: ${landscape ? '297mm' : '210mm'};
    min-height: ${landscape ? '209mm' : '296mm'};
    padding: ${m.top}mm ${m.right}mm ${m.bottom}mm ${m.left}mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .doc-inner {
    flex: 1;
    ${borderCss}
  }
  .doc-footer {
    margin-top: 4mm;
    padding-top: 2mm;
    border-top: 0.6pt solid #cbd5e1;
    display: flex;
    justify-content: space-between;
    font-size: 7.5pt;
    color: #64748b;
  }
</style>
</head>
<body>
  <div class="doc-sheet">
    <div class="doc-inner">${pageHtml}</div>
    ${
      doc.headerStyle !== 'plain'
        ? `<div class="doc-footer"><span>${doc.headerText.replace(/</g, '&lt;')}</span><span>${doc.footerText.replace(/</g, '&lt;')}</span></div>`
        : ''
    }
  </div>
</body>
</html>`);
  idoc.close();
  window.setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => {
      if (iframe.parentNode) document.body.removeChild(iframe);
    }, 1500);
  }, 200);
}

export type FazbearDocId =
  | 'cover'
  | 'legal'
  | 'safety'
  | 'animatronics'
  | 'defects'
  | 'confirmation';

export interface FazbearDocMeta {
  id: FazbearDocId;
  pageLabel: string;
  title: string;
  subtitle: string;
}

export const FAZBEAR_DOCS: FazbearDocMeta[] = [
  {
    id: 'cover',
    pageLabel: '1. Deckblatt',
    title: 'Prüfauftrag & Filial-Stammdaten',
    subtitle: 'Übersicht der Prüfmappe und Beteiligten',
  },
  {
    id: 'legal',
    pageLabel: '2. Rechtliches',
    title: 'Rechtliche & Gewerbliche Prüfung',
    subtitle: 'Lizenzen, Datenschutz, Aushänge & Markenrecht',
  },
  {
    id: 'safety',
    pageLabel: '3. Sicherheit',
    title: 'Sicherheit, Brandschutz & Hygiene',
    subtitle: 'Fluchtwege, Notstrom, Küche & Erste Hilfe',
  },
  {
    id: 'animatronics',
    pageLabel: '4. Technik',
    title: 'Animatronics- & Technik-Protokoll',
    subtitle: 'Bühnenabstände, Sensoren, Einheiten & Wartung',
  },
  {
    id: 'defects',
    pageLabel: '5. Mängel',
    title: 'Mängelbericht & Auflagenliste',
    subtitle: 'Nachbesserungen, Fristen & Kontrollen',
  },
  {
    id: 'confirmation',
    pageLabel: '6. Bestätigung',
    title: 'Offizielle Bestätigung & Unterschrift',
    subtitle: 'Abschließende Freigabe zur Veröffentlichung',
  },
];

export interface FazbearAuditForm {
  branchName: string;
  branchCode: string;
  city: string;
  caseNumber: string;
  operatorName: string;
  inspectorName: string;
  inspectionDate: string;
  decision: 'open' | 'approved' | 'conditional' | 'rejected';
  notes: string;
}

function esc(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function baseCss(bw: boolean): string {
  const accent = bw ? '#111827' : '#581c87';
  const accentSoft = bw ? '#f8fafc' : '#faf5ff';
  const gold = bw ? '#334155' : '#b45309';
  return `
    .fz-doc {
      font-family: "Plus Jakarta Sans", Arial, sans-serif;
      color: #0f172a;
      border: 2px solid ${accent};
      padding: 16px 20px 14px;
      min-height: 274mm;
      display: flex;
      flex-direction: column;
      background: #fff;
    }
    .fz-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      border-bottom: 2px solid ${accent};
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .fz-kicker {
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: ${accent};
    }
    .fz-title {
      font-size: 18px;
      font-weight: 800;
      margin: 2px 0 2px;
      color: #0f172a;
    }
    .fz-sub {
      font-size: 10px;
      color: #475569;
    }
    .fz-badge {
      border: 1.5px solid ${accent};
      background: ${accentSoft};
      padding: 6px 10px;
      font-size: 9px;
      font-weight: 700;
      text-align: right;
      white-space: nowrap;
      line-height: 1.35;
    }
    .fz-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 12px;
    }
    .fz-field {
      border: 1px solid #cbd5e1;
      padding: 6px 9px;
      background: #ffffff;
    }
    .fz-field-lbl {
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 2px;
    }
    .fz-field-val {
      font-size: 11px;
      font-weight: 600;
      min-height: 14px;
    }
    .fz-section {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      background: ${accentSoft};
      border-left: 4px solid ${accent};
      padding: 5px 9px;
      margin: 10px 0 6px;
      color: ${accent};
    }
    .fz-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.6px;
      margin-bottom: 8px;
    }
    .fz-table th {
      background: ${accent};
      color: #fff;
      text-align: left;
      padding: 6px 7px;
      font-weight: 700;
      border: 1px solid ${accent};
    }
    .fz-table td {
      border: 1px solid #94a3b8;
      padding: 6.5px 7px;
      vertical-align: top;
      line-height: 1.3;
    }
    .fz-cb {
      text-align: center;
      font-size: 12px;
      white-space: nowrap;
      width: 44px;
    }
    .fz-note-box {
      border: 1px solid #94a3b8;
      padding: 8px 10px;
      min-height: 54px;
      font-size: 10px;
      line-height: 1.45;
    }
    .fz-seal-row {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 14px;
      margin-top: 12px;
    }
    .fz-stamp {
      width: 185px;
      min-height: 92px;
      border: 2px dashed ${gold};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 8px;
      color: ${gold};
      font-weight: 800;
      font-size: 9.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .fz-stamp-inner {
      border: 1px solid ${gold};
      padding: 8px 10px;
      width: 100%;
    }
    .fz-decision-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 7px;
      margin: 10px 0 12px;
    }
    .fz-decision {
      border: 1.5px solid #334155;
      padding: 8px 11px;
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 11px;
      font-weight: 700;
    }
    .fz-decision.active {
      border-color: ${accent};
      background: ${accentSoft};
    }
    .fz-sig-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-top: 18px;
    }
    .fz-sig-box {
      border: 1px solid #cbd5e1;
      padding: 10px 12px;
    }
    .fz-sig-line {
      height: 46px;
      border-bottom: 1.5px solid #0f172a;
      margin-bottom: 5px;
    }
    .fz-sig-meta {
      font-size: 9px;
      color: #475569;
      line-height: 1.35;
    }
    .fz-footer {
      margin-top: auto;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      font-size: 8.5px;
      color: #64748b;
    }
  `;
}

function docHeader(form: FazbearAuditForm, pageNum: number, totalPages: number, docTitle: string, docSub: string): string {
  return `
    <div class="fz-header">
      <div>
        <div class="fz-kicker">Fazbear Entertainment · Prüf- &amp; Freigabeakte</div>
        <div class="fz-title">${esc(docTitle)}</div>
        <div class="fz-sub">${esc(docSub)}</div>
      </div>
      <div class="fz-badge">
        AZ: ${esc(form.caseNumber || 'FZ-2026-001')}<br/>
        Filiale: ${esc(form.branchCode || '#04')}<br/>
        Blatt ${pageNum} / ${totalPages}
      </div>
    </div>
  `;
}

function docFooter(form: FazbearAuditForm, docLabel: string): string {
  return `
    <div class="fz-footer">
      <span>${esc(form.branchName)} (${esc(form.branchCode)}) · ${esc(docLabel)}</span>
      <span>Fiktives Prüf- &amp; Rollenspiel-Dokument · Keine echte Behördenurkunde</span>
    </div>
  `;
}

function checklistTable(rows: { nr: string; item: string; note?: string }[]): string {
  return `
    <table class="fz-table">
      <thead>
        <tr>
          <th style="width:36px;">Nr.</th>
          <th>Prüfpunkt / Nachweis</th>
          <th class="fz-cb">Erfüllt</th>
          <th class="fz-cb">Teilw.</th>
          <th class="fz-cb">Fehlt</th>
          <th style="width:140px;">Bemerkung / Kürzel</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) => `
          <tr>
            <td style="font-weight:700;">${esc(r.nr)}</td>
            <td><strong>${esc(r.item)}</strong>${r.note ? `<br/><span style="color:#475569;font-size:8.6px;">${esc(r.note)}</span>` : ''}</td>
            <td class="fz-cb">☐</td>
            <td class="fz-cb">☐</td>
            <td class="fz-cb">☐</td>
            <td></td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;
}

function renderSingleDocBody(id: FazbearDocId, form: FazbearAuditForm, pageNum: number, totalPages: number): string {
  if (id === 'cover') {
    return `
      <div class="fz-doc">
        ${docHeader(form, pageNum, totalPages, 'Offizielle Prüfmappe & Deckblatt', 'Rechtliche, technische & sicherheitliche Vorabprüfung vor Veröffentlichung')}
        <div class="fz-section">1. Stammdaten der geprüften Filiale</div>
        <div class="fz-grid">
          <div class="fz-field"><div class="fz-field-lbl">Name der Filiale</div><div class="fz-field-val">${esc(form.branchName)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Filial-Kennung / Nummer</div><div class="fz-field-val">${esc(form.branchCode)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Standort / Ort</div><div class="fz-field-val">${esc(form.city)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Aktenzeichen</div><div class="fz-field-val">${esc(form.caseNumber)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Betreiber / Franchise-Nehmer</div><div class="fz-field-val">${esc(form.operatorName)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Verantwortlicher Prüfer</div><div class="fz-field-val">${esc(form.inspectorName)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Prüfdatum</div><div class="fz-field-val">${esc(form.inspectionDate)}</div></div>
          <div class="fz-field"><div class="fz-field-lbl">Zweck der Prüfung</div><div class="fz-field-val">Freigabe zur Veröffentlichung / Eröffnung</div></div>
        </div>

        <div class="fz-section">2. Inhaltsverzeichnis dieser Prüfmappe</div>
        <table class="fz-table">
          <thead>
            <tr>
              <th style="width:40px;">Blatt</th>
              <th>Dokument</th>
              <th style="width:95px;text-align:center;">Vollständig</th>
              <th style="width:95px;text-align:center;">Nachprüfung</th>
            </tr>
          </thead>
          <tbody>
            ${FAZBEAR_DOCS.map(
              (d, i) => `
              <tr>
                <td style="font-weight:700;">${i + 1}</td>
                <td><strong>${esc(d.title)}</strong><br/><span style="color:#475569;font-size:8.8px;">${esc(d.subtitle)}</span></td>
                <td style="text-align:center;font-size:12px;">☐</td>
                <td style="text-align:center;font-size:12px;">☐</td>
              </tr>`
            ).join('')}
          </tbody>
        </table>

        <div class="fz-section">3. Anlass &amp; Kurzeinschätzung</div>
        <div class="fz-note-box">${esc(form.notes || 'Alle eingereichten Unterlagen, rechtlichen Nachweise, Sicherheitsbereiche und Technikprotokolle der Filiale werden anhand der beigefügten Prüfbögen überprüft. Erst nach Abschluss aller Seiten darf die offizielle Bestätigung (Blatt 6) unterzeichnet werden.')}</div>

        <div class="fz-seal-row">
          <div class="fz-field" style="flex:1;">
            <div class="fz-field-lbl">Eingangsvermerk / Aktenablage</div>
            <div style="margin-top:8px;font-size:9.5px;color:#475569;">
              ☐ Erstprüfung &nbsp;&nbsp; ☐ Wiederholungsprüfung &nbsp;&nbsp; ☐ Sonderkontrolle<br/><br/>
              Eingereicht am: ____________________ &nbsp; Handzeichen: ___________
            </div>
          </div>
          <div class="fz-stamp">
            <div class="fz-stamp-inner">
              PRÜFAKTEN-EINGANG<br/>
              <span style="font-size:8px;font-weight:600;">${esc(form.caseNumber)}</span><br/>
              ${esc(form.inspectionDate)}
            </div>
          </div>
        </div>
        ${docFooter(form, 'Deckblatt')}
      </div>
    `;
  }

  if (id === 'legal') {
    return `
      <div class="fz-doc">
        ${docHeader(form, pageNum, totalPages, 'Rechtliche & Gewerbliche Prüfung', 'Prüfung aller rechtlichen Voraussetzungen zur Veröffentlichung & Eröffnung')}
        <div class="fz-section">A. Gewerbe-, Lizenz- &amp; Markenrecht</div>
        ${checklistTable([
          { nr: 'R-01', item: 'Gewerbeanmeldung & Betriebserlaubnis vorhanden', note: 'Vollständige Unterlagen im Filialbüro hinterlegt' },
          { nr: 'R-02', item: 'Franchise- / Lizenzvertrag gültig', note: 'Nutzung von Namen, Logos & Charakteren rechtmäßig freigegeben' },
          { nr: 'R-03', item: 'Haftpflicht- & Betriebsversicherung nachgewiesen', note: 'Gültiger Versicherungsschein inkl. Deckungssumme' },
          { nr: 'R-04', item: 'Urheber- & Musikrechte für Bühnenprogramm geklärt', note: 'Lizenzen für Jingles, Audiofiles & Werbemittel' },
        ])}
        <div class="fz-section">B. Datenschutz, Aushänge &amp; Verbraucherschutz</div>
        ${checklistTable([
          { nr: 'R-05', item: 'Kameraüberwachungs-Hinweisschilder gut sichtbar', note: 'Kennzeichnung an Eingang, Fluren & Sicherheitsraum' },
          { nr: 'R-06', item: 'Datenschutzerklärung & Impressum vollständig', note: 'Für Website, Aushang & Reservierungssystem' },
          { nr: 'R-07', item: 'Jugendschutz- & Altersfreigabehinweise korrekt', note: 'Öffnungszeiten, Aufsichtshinweise & Veranstaltungsregeln' },
          { nr: 'R-08', item: 'Hausordnung, Preisliste & Allergenkennzeichnung', note: 'Lesbar im Kassen- und Speisebereich angebracht' },
          { nr: 'R-09', item: 'Notrufnummern & Verantwortliche Person ausgehängt', note: 'Schichtleitung, Notdienst & Filialkontakt aktuell' },
        ])}
        <div class="fz-section">Rechtliche Vermerke / Fehlende Unterlagen</div>
        <div class="fz-note-box" style="min-height:74px;"></div>
        <div class="fz-sig-grid" style="margin-top:12px;">
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Datum &amp; Kürzel Prüfer (Rechtliches)</div></div>
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Kenntnisnahme Filialleitung</div></div>
        </div>
        ${docFooter(form, 'Rechtliche Prüfung')}
      </div>
    `;
  }

  if (id === 'safety') {
    return `
      <div class="fz-doc">
        ${docHeader(form, pageNum, totalPages, 'Sicherheit, Brandschutz & Hygiene', 'Kontrolle der Betriebs-, Besucher- und Küchensicherheit')}
        <div class="fz-section">A. Brandschutz, Fluchtwege &amp; Energie</div>
        ${checklistTable([
          { nr: 'S-01', item: 'Flucht- und Rettungswege frei & beleuchtet', note: 'Keine Kisten, Deko oder Möbel vor Notausgängen' },
          { nr: 'S-02', item: 'Feuerlöscher geprüft & leicht erreichbar', note: 'Prüfplakette aktuell, Standorte gekennzeichnet' },
          { nr: 'S-03', item: 'Sicherheitstüren & Notstromversorgung getestet', note: 'Verriegelung, Energieanzeige & Notbeleuchtung funktionsfähig' },
          { nr: 'S-04', item: 'Alarmsystem & Rauchmelder funktionsbereit', note: 'Letzter Funktionstest protokolliert' },
        ])}
        <div class="fz-section">B. Hygiene, Gastronomie &amp; Erste Hilfe</div>
        ${checklistTable([
          { nr: 'S-05', item: 'Küche & Pizza-Ofen sauber und vorschriftsmäßig', note: 'Arbeitsflächen desinfiziert, Fettfilter gereinigt' },
          { nr: 'S-06', item: 'Kühlkette & Mindesthaltbarkeit kontrolliert', note: 'Temperaturliste vollständig geführt' },
          { nr: 'S-07', item: 'Erste-Hilfe-Kasten vollständig & nicht abgelaufen', note: 'Standort beschildert, geschultes Personal benannt' },
          { nr: 'S-08', item: 'Zugang zu Backstage / Parts & Service gesichert', note: 'Nur für autorisiertes Personal zugänglich' },
          { nr: 'S-09', item: 'Sanitäranlagen, Lüftung & Bodenbeläge sicher', note: 'Keine Rutsch- oder Stolperstellen im Gästebereich' },
        ])}
        <div class="fz-section">Zusätzliche Beobachtungen / Sicherheitshinweise</div>
        <div class="fz-note-box" style="min-height:74px;"></div>
        <div class="fz-sig-grid" style="margin-top:12px;">
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Datum &amp; Kürzel Prüfer (Sicherheit)</div></div>
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Bestätigung Schicht-/Küchenleitung</div></div>
        </div>
        ${docFooter(form, 'Sicherheit & Hygiene')}
      </div>
    `;
  }

  if (id === 'animatronics') {
    return `
      <div class="fz-doc">
        ${docHeader(form, pageNum, totalPages, 'Animatronics- & Technik-Protokoll', 'Funktions-, Sicherheits- und Wartungsprüfung aller Bühnen-Einheiten')}
        <div class="fz-section">A. Geprüfte Einheiten im Überblick</div>
        <table class="fz-table">
          <thead>
            <tr>
              <th style="width:36px;">Nr.</th>
              <th>Einheit / Bezeichnung</th>
              <th style="width:110px;">Serien-Nr.</th>
              <th style="width:76px;text-align:center;">Mechanik</th>
              <th style="width:76px;text-align:center;">Elektrik</th>
              <th style="width:92px;text-align:center;">Freigabe</th>
            </tr>
          </thead>
          <tbody>
            ${[
              'Bühnen-Einheit 1 (z. B. Hauptfigur)',
              'Bühnen-Einheit 2 (z. B. Gitarre / Side)',
              'Bühnen-Einheit 3 (z. B. Nebenbühne)',
              'Bühnen-Einheit 4 (z. B. Sonderbereich)',
              'Reserve- / Ersatzeinheit',
            ]
              .map(
                (label, idx) => `
              <tr>
                <td style="font-weight:700;">E${idx + 1}</td>
                <td>${label}</td>
                <td></td>
                <td style="text-align:center;">☐ OK</td>
                <td style="text-align:center;">☐ OK</td>
                <td style="text-align:center;">☐ Ja &nbsp; ☐ Nein</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="fz-section">B. Sicherheits- &amp; Betriebsbedingungen</div>
        ${checklistTable([
          { nr: 'T-01', item: 'Bühnenabstand & Absperrung zum Publikum eingehalten', note: 'Schutzgeländer fest montiert, Warnlinien sichtbar' },
          { nr: 'T-02', item: 'Not-Aus-Schalter geprüft & beschriftet', note: 'Sofortige Abschaltung aller Bewegungen getestet' },
          { nr: 'T-03', item: 'Kabelkanäle, Netzteile & Steckverbindungen sicher', note: 'Keine offenen Drähte, kein Überhitzen' },
          { nr: 'T-04', item: 'Lautstärke, Licht- & Stroboskop-Effekte geprüft', note: 'Einhaltung der Grenzwerte für Gäste & Kinder' },
          { nr: 'T-05', item: 'Wartungslogbuch & Nachtschicht-Protokoll angelegt', note: 'Störungen werden lückenlos dokumentiert' },
        ])}
        <div class="fz-section">Technische Hinweise / Wartungsintervalle</div>
        <div class="fz-note-box" style="min-height:64px;"></div>
        <div class="fz-sig-grid" style="margin-top:12px;">
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Datum &amp; Kürzel Techniker</div></div>
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:30px;"></div><div class="fz-sig-meta">Bestätigung Prüfer (Technik)</div></div>
        </div>
        ${docFooter(form, 'Technik-Protokoll')}
      </div>
    `;
  }

  if (id === 'defects') {
    return `
      <div class="fz-doc">
        ${docHeader(form, pageNum, totalPages, 'Mängelbericht & Auflagenliste', 'Erfassung aller Abweichungen, Fristen und Nachkontrollen')}
        <div class="fz-section">A. Festgestellte Mängel &amp; Nachbesserungsbedarf</div>
        <table class="fz-table">
          <thead>
            <tr>
              <th style="width:34px;">Nr.</th>
              <th style="width:88px;">Bereich</th>
              <th>Beschreibung des Mangels / Auflage</th>
              <th style="width:68px;">Priorität</th>
              <th style="width:74px;">Frist</th>
              <th style="width:82px;">Behoben am</th>
            </tr>
          </thead>
          <tbody>
            ${Array.from({ length: 8 })
              .map(
                (_, i) => `
              <tr>
                <td style="height:34px;font-weight:700;">M${i + 1}</td>
                <td></td>
                <td></td>
                <td style="font-size:8.5px;">☐ Hoch<br/>☐ Mittel</td>
                <td></td>
                <td></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="fz-section">B. Ergebnis der Mängelprüfung</div>
        <div class="fz-note-box" style="min-height:58px;">
          ☐ Es wurden <strong>keine Mängel</strong> festgestellt.<br/>
          ☐ Geringfügige Mängel – Veröffentlichung unter Auflagen möglich.<br/>
          ☐ Erhebliche Mängel – <strong>Nachprüfung zwingend erforderlich</strong> bis: ___________________
        </div>
        <div class="fz-sig-grid" style="margin-top:16px;">
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:34px;"></div><div class="fz-sig-meta">Datum &amp; Unterschrift Prüfer</div></div>
          <div class="fz-sig-box"><div class="fz-sig-line" style="height:34px;"></div><div class="fz-sig-meta">Kenntnisnahme Betreiber / Frist akzeptiert</div></div>
        </div>
        ${docFooter(form, 'Mängelbericht')}
      </div>
    `;
  }

  // confirmation (final page)
  const checkApproved = form.decision === 'approved' ? '☑' : '☐';
  const checkCond = form.decision === 'conditional' ? '☑' : '☐';
  const checkRejected = form.decision === 'rejected' ? '☑' : '☐';

  return `
    <div class="fz-doc">
      ${docHeader(form, pageNum, totalPages, 'Offizielle Freigabe-Bestätigung', 'Abschließende Erklärung zur Zulassung und Veröffentlichung der Filiale')}
      <div class="fz-section">1. Geprüfte Einrichtung</div>
      <div class="fz-grid">
        <div class="fz-field"><div class="fz-field-lbl">Filiale</div><div class="fz-field-val">${esc(form.branchName)} (${esc(form.branchCode)})</div></div>
        <div class="fz-field"><div class="fz-field-lbl">Standort</div><div class="fz-field-val">${esc(form.city)}</div></div>
        <div class="fz-field"><div class="fz-field-lbl">Betreiber / Franchise-Nehmer</div><div class="fz-field-val">${esc(form.operatorName)}</div></div>
        <div class="fz-field"><div class="fz-field-lbl">Aktenzeichen &amp; Datum</div><div class="fz-field-val">${esc(form.caseNumber)} · ${esc(form.inspectionDate)}</div></div>
      </div>

      <div class="fz-section">2. Offizielle Prüfentscheidung</div>
      <div class="fz-decision-grid">
        <div class="fz-decision ${form.decision === 'approved' ? 'active' : ''}">
          <span style="font-size:15px;">${checkApproved}</span>
          <span>FREIGEGEBEN – Die Filiale erfüllt alle rechtlichen, sicherheitlichen und technischen Anforderungen und darf veröffentlicht bzw. eröffnet werden.</span>
        </div>
        <div class="fz-decision ${form.decision === 'conditional' ? 'active' : ''}">
          <span style="font-size:15px;">${checkCond}</span>
          <span>FREIGEGEBEN MIT AUFLAGEN – Veröffentlichung vorläufig zulässig; die im Mängelbericht (Blatt 5) genannten Punkte sind fristgerecht nachzureichen.</span>
        </div>
        <div class="fz-decision ${form.decision === 'rejected' ? 'active' : ''}">
          <span style="font-size:15px;">${checkRejected}</span>
          <span>NICHT FREIGEGEBEN – Veröffentlichung derzeit unzulässig. Erneute vollständige Prüfung nach Mängelbeseitigung erforderlich.</span>
        </div>
      </div>

      <div class="fz-section">3. Verbindliche Bestätigung &amp; Erklärung</div>
      <div class="fz-note-box" style="min-height:68px;">
        Hiermit wird bestätigt, dass sämtliche Prüfbögen dieser Akte (Rechtliches, Sicherheit &amp; Hygiene, Animatronics &amp; Technik sowie ggf. der Mängelbericht) wahrheitsgemäß ausgefüllt und gegengeprüft wurden. Änderungen an Aufbau, Technik, Lizenzen oder Sicherheitsvorkehrungen nach der Freigabe müssen unverzüglich gemeldet werden.<br/><br/>
        <strong>Zusätzliche Bemerkung:</strong> ${esc(form.notes || '_____________________________________________________________________________')}
      </div>

      <div class="fz-seal-row" style="margin-top:14px;">
        <div class="fz-field" style="flex:1;">
          <div class="fz-field-lbl">Ort, Datum der Entscheidung</div>
          <div class="fz-field-val" style="margin-top:6px;">${esc(form.city)}, ${esc(form.inspectionDate)}</div>
          <div class="fz-field-lbl" style="margin-top:14px;">Gültig bis / Nächste Regelprüfung</div>
          <div class="fz-field-val">__________________________</div>
        </div>
        <div class="fz-stamp">
          <div class="fz-stamp-inner">
            ${
              form.decision === 'approved'
                ? '★ FREIGEGEBEN ★'
                : form.decision === 'conditional'
                ? 'MIT AUFLAGEN'
                : form.decision === 'rejected'
                ? 'ABGELEHNT'
                : 'OFFIZIELLES SIEGEL'
            }<br/>
            <span style="font-size:7.8px;font-weight:600;display:block;margin-top:4px;">
              Prüfstelle<br/>${esc(form.caseNumber)}<br/>${esc(form.inspectionDate)}
            </span>
          </div>
        </div>
      </div>

      <div class="fz-sig-grid">
        <div class="fz-sig-box">
          <div class="fz-sig-line"></div>
          <div class="fz-sig-meta">
            <strong>Unterschrift Prüfer / Prüfstelle</strong><br/>
            Name: ${esc(form.inspectorName)}<br/>
            Ort, Datum: _______________________
          </div>
        </div>
        <div class="fz-sig-box">
          <div class="fz-sig-line"></div>
          <div class="fz-sig-meta">
            <strong>Unterschrift Betreiber / Filialleitung</strong><br/>
            Name: ${esc(form.operatorName)}<br/>
            Ort, Datum: _______________________
          </div>
        </div>
      </div>

      <div style="margin-top:12px;border:1px solid #cbd5e1;padding:7px 10px;font-size:9px;color:#475569;">
        <strong>Optional · Zeuge / Sicherheitsbeauftragte(r):</strong> &nbsp; Name: ________________________ &nbsp; Unterschrift: ________________________
      </div>

      ${docFooter(form, 'Offizielle Bestätigung')}
    </div>
  `;
}

export function renderFazbearAuditHtml(
  docIds: FazbearDocId[],
  form: FazbearAuditForm,
  opts: { bw: boolean }
): string {
  const active = docIds.length > 0 ? docIds : FAZBEAR_DOCS.map((d) => d.id);
  const total = active.length;
  return `<style>${baseCss(opts.bw)}</style>${active
    .map(
      (id, idx) =>
        `<div class="ex-page">${renderSingleDocBody(id, form, idx + 1, total)}</div>`
    )
    .join('')}`;
}

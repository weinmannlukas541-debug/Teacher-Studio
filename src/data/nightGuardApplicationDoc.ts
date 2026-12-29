export interface NightGuardAppForm {
  applicantName: string;
  birthDate: string;
  address: string;
  phone: string;
  branchName: string;
  branchCode: string;
  employeeId: string;
  caseNumber: string;
  startDate: string;
  shiftTime: string;
  hourlyWage: string;
  emergencyContact: string;
  sealStatus: 'approved' | 'received' | 'pending';
  notes: string;
}

function esc(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function officialSealSvg(accent: string, statusLabel: string, code: string, dateText: string, idPrefix = 'ng'): string {
  const safeStatus = esc(statusLabel);
  const safeCode = esc(code);
  const safeDate = esc(dateText);
  const topId = `${idPrefix}TopArc`;
  const botId = `${idPrefix}BotArc`;
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="128" height="128" style="display:block;transform:rotate(-11deg);opacity:0.9;">
      <circle cx="90" cy="90" r="82" fill="none" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="90" cy="90" r="74" fill="none" stroke="${accent}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <circle cx="90" cy="90" r="52" fill="none" stroke="${accent}" stroke-width="2"/>
      <path id="${topId}" d="M 24 90 A 66 66 0 1 1 156 90" fill="none"/>
      <path id="${botId}" d="M 156 90 A 66 66 0 1 1 24 90" fill="none"/>
      <text font-family="Arial, sans-serif" font-size="9.5" font-weight="800" fill="${accent}" letter-spacing="1.6">
        <textPath href="#${topId}" startOffset="50%" text-anchor="middle">FAZBEAR ENTERTAINMENT</textPath>
      </text>
      <text font-family="Arial, sans-serif" font-size="8.6" font-weight="700" fill="${accent}" letter-spacing="1.4">
        <textPath href="#${botId}" startOffset="50%" text-anchor="middle">OFFIZIELLES PRÜFSIEGEL</textPath>
      </text>
      <rect x="26" y="72" width="128" height="36" rx="4" fill="#ffffff" stroke="${accent}" stroke-width="2.2"/>
      <text x="90" y="88" text-anchor="middle" font-family="Arial, sans-serif" font-size="11.5" font-weight="900" fill="${accent}" letter-spacing="1.2">${safeStatus}</text>
      <text x="90" y="101" text-anchor="middle" font-family="monospace" font-size="7.6" font-weight="700" fill="${accent}">${safeCode}</text>
      <text x="90" y="57" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="900" fill="${accent}">★ ★ ★</text>
      <text x="90" y="125" text-anchor="middle" font-family="monospace" font-size="7.5" font-weight="700" fill="${accent}">${safeDate}</text>
    </svg>
  `;
}

function rectStampSvg(stampColor: string, label: string, sub: string): string {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 66" width="168" height="53" style="display:block;transform:rotate(-5deg);opacity:0.88;">
      <rect x="3" y="3" width="204" height="60" rx="5" fill="#ffffff" stroke="${stampColor}" stroke-width="3.5"/>
      <rect x="9" y="9" width="192" height="48" rx="2" fill="none" stroke="${stampColor}" stroke-width="1.2"/>
      <text x="105" y="31" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="900" fill="${stampColor}" letter-spacing="1.5">${esc(label)}</text>
      <text x="105" y="47" text-anchor="middle" font-family="monospace" font-size="8.2" font-weight="700" fill="${stampColor}" letter-spacing="0.8">${esc(sub)}</text>
    </svg>
  `;
}

function barcodeSvg(seedText: string): string {
  const bars: string[] = [];
  let x = 0;
  for (let i = 0; i < 36; i++) {
    const code = seedText.charCodeAt(i % Math.max(1, seedText.length)) || 65;
    const w = ((code + i * 7) % 3) + 1.2;
    const gap = ((code + i * 3) % 2) + 1.5;
    bars.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="28" fill="#0f172a"/>`);
    x += w + gap;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(x)} 28" width="142" height="24" style="display:block;">${bars.join('')}</svg>`;
}

function handwrittenSignatureSvg(inkColor: string, variant: 'hr' | 'equipment' = 'hr'): string {
  const path =
    variant === 'hr'
      ? `M 8 36 C 14 14, 24 6, 22 24 C 20 35, 16 40, 26 26 C 32 18, 36 22, 34 30 C 33 34, 42 20, 48 22 C 51 23, 46 34, 54 27 C 60 22, 66 10, 63 29 C 61 36, 70 23, 76 26 C 81 28, 86 18, 92 24 C 96 28, 102 22, 109 25 C 118 29, 128 19, 142 23 C 154 26, 168 20, 184 24`
      : `M 10 34 C 18 10, 28 8, 25 25 C 23 36, 32 19, 40 24 C 45 27, 48 16, 52 28 C 55 36, 62 18, 70 23 C 76 27, 84 14, 82 30 C 81 36, 94 21, 104 25 C 116 29, 134 20, 152 24 C 164 26, 174 22, 182 23`;
  const underline =
    variant === 'hr'
      ? `M 14 40 Q 95 32 178 36`
      : `M 18 39 Q 98 33 172 35`;
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 196 46" width="168" height="39" style="display:block;overflow:visible;margin-bottom:-4px;">
      <path d="${path}" fill="none" stroke="${inkColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${underline}" fill="none" stroke="${inkColor}" stroke-width="1.25" stroke-linecap="round" opacity="0.82"/>
    </svg>
  `;
}

function baseCss(bw: boolean): string {
  const primary = bw ? '#0f172a' : '#4c1d95';
  const soft = bw ? '#f8fafc' : '#f5f3ff';
  const stamp = bw ? '#1e293b' : '#b91c1c';
  const seal = bw ? '#0f172a' : '#1e3a8a';
  return `
    .ng-doc {
      font-family: "Plus Jakarta Sans", Arial, sans-serif;
      color: #0f172a;
      border: 2.5px solid ${primary};
      padding: 16px 20px 14px;
      min-height: 274mm;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      position: relative;
      overflow: hidden;
    }
    .ng-watermark {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      font-size: 56px;
      font-weight: 900;
      letter-spacing: 0.14em;
      color: ${primary};
      opacity: 0.035;
      transform: rotate(-32deg);
      user-select: none;
    }
    .ng-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
      border-bottom: 2.5px solid ${primary};
      padding-bottom: 10px;
      margin-bottom: 12px;
      position: relative;
    }
    .ng-kicker {
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${primary};
    }
    .ng-title {
      font-size: 19px;
      font-weight: 900;
      margin: 2px 0;
      letter-spacing: -0.01em;
    }
    .ng-sub {
      font-size: 10px;
      color: #475569;
    }
    .ng-meta-box {
      border: 1.5px solid ${primary};
      background: ${soft};
      padding: 6px 10px;
      font-size: 8.8px;
      line-height: 1.45;
      text-align: right;
      white-space: nowrap;
    }
    .ng-section {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      background: ${soft};
      border-left: 4px solid ${primary};
      padding: 5px 9px;
      margin: 10px 0 6px;
      color: ${primary};
    }
    .ng-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      margin-bottom: 6px;
    }
    .ng-grid-3 {
      display: grid;
      grid-template-columns: 1.2fr 1fr 1fr;
      gap: 7px;
      margin-bottom: 6px;
    }
    .ng-field {
      border: 1px solid #94a3b8;
      padding: 5px 8px;
      background: #fff;
    }
    .ng-lbl {
      font-size: 8px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 2px;
    }
    .ng-val {
      font-size: 11px;
      font-weight: 700;
      min-height: 14px;
      color: #0f172a;
    }
    .ng-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
      margin-bottom: 6px;
    }
    .ng-table th {
      background: ${primary};
      color: #fff;
      padding: 5px 7px;
      text-align: left;
      border: 1px solid ${primary};
    }
    .ng-table td {
      border: 1px solid #94a3b8;
      padding: 5.5px 7px;
      vertical-align: middle;
    }
    .ng-checks {
      display: grid;
      grid-template-columns: 1fr;
      gap: 4px;
      font-size: 9.4px;
      line-height: 1.35;
      margin-bottom: 6px;
    }
    .ng-check-row {
      border: 1px solid #cbd5e1;
      padding: 4.5px 8px;
      display: flex;
      gap: 7px;
      align-items: flex-start;
    }
    .ng-seal-area {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin: 10px 0 6px;
      padding: 8px 12px;
      border: 1.5px solid ${primary};
      background: ${soft};
    }
    .ng-sig-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 8px;
    }
    .ng-sig-box {
      border: 1px solid #94a3b8;
      padding: 8px 10px;
      background: #fff;
    }
    .ng-sig-line {
      height: 44px;
      border-bottom: 1.5px solid #0f172a;
      margin-bottom: 4px;
      display: flex;
      align-items: flex-end;
      justify-content: flex-start;
      padding-left: 6px;
      overflow: visible;
    }
    .ng-sig-meta {
      font-size: 8.6px;
      color: #475569;
      line-height: 1.35;
    }
    .ng-badge-card {
      border: 2px dashed #475569;
      padding: 12px;
      margin: 8px 0 12px;
      background: #fff;
    }
    .ng-id-inner {
      border: 2px solid ${primary};
      padding: 12px 14px;
      display: flex;
      gap: 14px;
      align-items: center;
      background: ${soft};
    }
    .ng-photo {
      width: 96px;
      height: 120px;
      border: 1.5px solid ${primary};
      background: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 8.5px;
      color: #64748b;
      flex-shrink: 0;
    }
    .ng-stamp-color { color: ${stamp}; }
    .ng-seal-color { color: ${seal}; }
    .ng-footer {
      margin-top: auto;
      padding-top: 7px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8px;
      color: #64748b;
    }
  `;
}

export function renderNightGuardAppHtml(
  form: NightGuardAppForm,
  opts: { bw: boolean; includeBadgePage?: boolean }
): string {
  const sealColor = opts.bw ? '#0f172a' : '#1e3a8a';
  const stampColor = opts.bw ? '#111827' : '#b91c1c';
  const sigInk = opts.bw ? '#0f172a' : '#1e3a8a';
  const today = new Date().toLocaleDateString('de-DE');

  const statusText =
    form.sealStatus === 'approved'
      ? 'GENEHMIGT'
      : form.sealStatus === 'pending'
      ? 'IN PRÜFUNG'
      : 'EINGEGANGEN';

  const stampTitle =
    form.sealStatus === 'approved'
      ? 'EINSTELLUNG FREIGEGEBEN'
      : form.sealStatus === 'pending'
      ? 'PRÜFUNG LÄUFT'
      : 'AKTE REGISTRIERT';

  const page1 = `
    <div class="ex-page">
      <div class="ng-doc">
        <div class="ng-watermark">OFFICIAL · NIGHT GUARD</div>
        <div class="ng-header">
          <div>
            <div class="ng-kicker">Fazbear Entertainment · Zentrale Personalstelle</div>
            <div class="ng-title">OFFIZIELLE JOB-ANMELDUNG</div>
            <div class="ng-sub">Antrag &amp; Registrierungsurkunde für den Einsatz als <strong>Nachtwächter (Night Guard)</strong></div>
          </div>
          <div class="ng-meta-box">
            <strong>Formular:</strong> FE-NW-2026<br/>
            <strong>Aktenzeichen:</strong> ${esc(form.caseNumber)}<br/>
            <strong>Personal-Nr.:</strong> ${esc(form.employeeId)}<br/>
            <strong>Blatt:</strong> 1 / ${opts.includeBadgePage !== false ? '2' : '1'}
          </div>
        </div>

        <div class="ng-section">1. Persönliche Angaben der / des Bewerbers</div>
        <div class="ng-grid-2">
          <div class="ng-field"><div class="ng-lbl">Vollständiger Name</div><div class="ng-val">${esc(form.applicantName)}</div></div>
          <div class="ng-field"><div class="ng-lbl">Geburtsdatum</div><div class="ng-val">${esc(form.birthDate)}</div></div>
        </div>
        <div class="ng-grid-2">
          <div class="ng-field"><div class="ng-lbl">Wohnanschrift</div><div class="ng-val">${esc(form.address)}</div></div>
          <div class="ng-field"><div class="ng-lbl">Telefon / Erreichbarkeit</div><div class="ng-val">${esc(form.phone)}</div></div>
        </div>
        <div class="ng-field" style="margin-bottom:6px;">
          <div class="ng-lbl">Notfallkontakt (Name &amp; Telefonnummer)</div>
          <div class="ng-val">${esc(form.emergencyContact)}</div>
        </div>

        <div class="ng-section">2. Einsatzort, Schichtzeit &amp; Vergütung</div>
        <div class="ng-grid-3">
          <div class="ng-field"><div class="ng-lbl">Filiale / Einsatzort</div><div class="ng-val">${esc(form.branchName)}</div></div>
          <div class="ng-field"><div class="ng-lbl">Filial-Kennung</div><div class="ng-val">${esc(form.branchCode)}</div></div>
          <div class="ng-field"><div class="ng-lbl">Dienstbeginn</div><div class="ng-val">${esc(form.startDate)}</div></div>
        </div>
        <div class="ng-grid-3">
          <div class="ng-field"><div class="ng-lbl">Position</div><div class="ng-val">Nachtwächter / Sicherheit</div></div>
          <div class="ng-field"><div class="ng-lbl">Reguläre Schichtzeit</div><div class="ng-val">${esc(form.shiftTime)}</div></div>
          <div class="ng-field"><div class="ng-lbl">Vergütung / Satz</div><div class="ng-val">${esc(form.hourlyWage)}</div></div>
        </div>

        <div class="ng-section">3. Pflichterklärungen &amp; Sicherheitsbestätigungen</div>
        <div class="ng-checks">
          <div class="ng-check-row"><span>☑</span><span><strong>Wach- &amp; Kontrollpflicht:</strong> Regelmäßige Kontrolle der Überwachungskameras, Zugänge und Sicherheitstüren während der gesamten Nachtschicht.</span></div>
          <div class="ng-check-row"><span>☑</span><span><strong>Energie- &amp; Notfallmanagement:</strong> Sparsamer Umgang mit der Notstromversorgung sowie sofortige Meldung ungewöhnlicher Vorkommnisse.</span></div>
          <div class="ng-check-row"><span>☑</span><span><strong>Zutrittsregelung:</strong> Kein eigenmächtiger Zutritt für unbefugte Personen während der Nachtzeit; Backstage- &amp; Werkstattbereiche bleiben verschlossen.</span></div>
          <div class="ng-check-row"><span>☑</span><span><strong>Verschwiegenheit &amp; Datenschutz:</strong> Videoaufnahmen, Dienstpläne und interne Vorfälle werden streng vertraulich behandelt.</span></div>
        </div>

        <div class="ng-section">4. Amtlicher Registrierungsvermerk &amp; Offizielles Siegel</div>
        <div class="ng-seal-area">
          <div style="flex:1;min-width:0;">
            ${rectStampSvg(stampColor, stampTitle, `PERSONALSTELLE · ${today}`)}
            <div style="margin-top:8px;font-size:9px;color:#334155;line-height:1.4;">
              <strong>Dokumenten-Code:</strong> ${esc(form.caseNumber)}-${esc(form.employeeId)}<br/>
              <strong>Bemerkung:</strong> ${esc(form.notes || 'Anmeldung vollständig erfasst und mit offiziellem Prüfsiegel versehen.')}
            </div>
            <div style="margin-top:6px;">${barcodeSvg(`${form.caseNumber}${form.employeeId}`)}</div>
          </div>
          <div style="flex-shrink:0;">
            ${officialSealSvg(sealColor, statusText, form.employeeId || 'NW-001', today, 'ngP1')}
          </div>
        </div>

        <div class="ng-sig-grid">
          <div class="ng-sig-box">
            <div class="ng-sig-line"></div>
            <div class="ng-sig-meta">
              <strong>Unterschrift Bewerber / Nachtwächter</strong><br/>
              Name: ${esc(form.applicantName)}<br/>
              Ort, Datum: ________________________
            </div>
          </div>
          <div class="ng-sig-box">
            <div class="ng-sig-line">${handwrittenSignatureSvg(sigInk, 'hr')}</div>
            <div class="ng-sig-meta">
              <strong>Unterschrift Personalstelle / Filialleitung</strong><br/>
              ${esc(form.branchName)} (${esc(form.branchCode)})<br/>
              Ort, Datum: Zentrale, ${today}
            </div>
          </div>
        </div>

        <div class="ng-footer">
          <span>Offizielle Job-Anmeldung · ${esc(form.caseNumber)} · ${esc(form.branchCode)}</span>
          <span>Fiktives Job-Anmelde- &amp; Rollenspiel-Dokument · Keine echte Arbeitgeber- oder Behördenurkunde</span>
        </div>
      </div>
    </div>
  `;

  if (opts.includeBadgePage === false) {
    return `<style>${baseCss(opts.bw)}</style>${page1}`;
  }

  const page2 = `
    <div class="ex-page">
      <div class="ng-doc">
        <div class="ng-watermark">ID BADGE · EQUIPMENT</div>
        <div class="ng-header">
          <div>
            <div class="ng-kicker">Fazbear Entertainment · Anlage zur Job-Anmeldung</div>
            <div class="ng-title">DIENSTAUSWEIS &amp; ÜBERGABEPROTOKOLL</div>
            <div class="ng-sub">Ausschneidbarer Dienstausweis und Empfangsbestätigung der Nachtschicht-Ausrüstung</div>
          </div>
          <div class="ng-meta-box">
            <strong>Formular:</strong> FE-NW-ID<br/>
            <strong>Personal-Nr.:</strong> ${esc(form.employeeId)}<br/>
            <strong>Blatt:</strong> 2 / 2
          </div>
        </div>

        <div class="ng-section">1. Vorläufiger Dienstausweis (zum Ausschneiden &amp; Laminieren)</div>
        <div class="ng-badge-card">
          <div class="ng-id-inner">
            <div class="ng-photo">Passfoto<br/>hier einkleben<br/>(35 × 45 mm)</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:9px;font-weight:800;letter-spacing:0.14em;color:${opts.bw ? '#0f172a' : '#4c1d95'};text-transform:uppercase;">
                ${esc(form.branchName)} · NIGHT SECURITY
              </div>
              <div style="font-size:18px;font-weight:900;margin:3px 0 6px;">${esc(form.applicantName)}</div>
              <div style="font-size:10px;line-height:1.55;">
                <strong>Dienstgrad:</strong> Nachtwächter (Night Guard)<br/>
                <strong>Personal-Nr.:</strong> ${esc(form.employeeId)} &nbsp;|&nbsp; <strong>Filiale:</strong> ${esc(form.branchCode)}<br/>
                <strong>Schicht:</strong> ${esc(form.shiftTime)} &nbsp;|&nbsp; <strong>Gültig ab:</strong> ${esc(form.startDate)}
              </div>
              <div style="margin-top:8px;">${barcodeSvg(`ID-${form.employeeId}-${form.branchCode}`)}</div>
            </div>
            <div style="flex-shrink:0;">
              ${officialSealSvg(sealColor, statusText, form.employeeId || 'NW-001', today, 'ngP2')}
            </div>
          </div>
        </div>

        <div class="ng-section">2. Ausgabe von Arbeitsmitteln &amp; Schlüsseln</div>
        <table class="ng-table">
          <thead>
            <tr>
              <th style="width:36px;">Nr.</th>
              <th>Gegenstand / Ausrüstung</th>
              <th style="width:88px;text-align:center;">Ausgegeben</th>
              <th style="width:120px;">Serien- / Kenn-Nr.</th>
              <th style="width:92px;">Rückgabe</th>
            </tr>
          </thead>
          <tbody>
            ${[
              'Dienstausweis & Schlüsselband (Lanyard)',
              'Zugangskarte / Generalschlüssel Sicherheitsbüro',
              'Hochleistungs-Taschenlampe inkl. Ersatzbatterien',
              'Nachtschicht-Dienstbuch & Notfallliste',
              'Funkgerät / Telefon-Durchwahl Sicherheitsraum',
              'Dienst-Shirt & Namensschild (Nachtwache)',
            ]
              .map(
                (item, i) => `
              <tr>
                <td style="font-weight:700;">A${i + 1}</td>
                <td>${item}</td>
                <td style="text-align:center;">☐ Ja &nbsp; ☐ Nein</td>
                <td></td>
                <td></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="ng-section">3. Kurz-Checkliste Sicherheitsunterweisung</div>
        <div class="ng-checks">
          <div class="ng-check-row"><span>☐</span><span>Standort aller Notausgänge, Feuerlöscher und des Verbandkastens gezeigt.</span></div>
          <div class="ng-check-row"><span>☐</span><span>Bedienung des Kamera-Monitors, der Bürotüren und der Lichtschalter erklärt.</span></div>
          <div class="ng-check-row"><span>☐</span><span>Notfall-Telefonnummern (Schichtleitung, Notdienst, Technik) ausgehändigt.</span></div>
          <div class="ng-check-row"><span>☐</span><span>Arbeitszeit-, Pausen- und Schichtübergabe-Regelung besprochen.</span></div>
        </div>

        <div class="ng-sig-grid" style="margin-top:16px;">
          <div class="ng-sig-box">
            <div class="ng-sig-line"></div>
            <div class="ng-sig-meta">
              <strong>Ausrüstung erhalten (Unterschrift Nachtwächter)</strong><br/>
              Name: ${esc(form.applicantName)} · Datum: _______________
            </div>
          </div>
          <div class="ng-sig-box">
            <div class="ng-sig-line">${handwrittenSignatureSvg(sigInk, 'equipment')}</div>
            <div class="ng-sig-meta">
              <strong>Ausgegeben durch (Personal- / Filialleitung)</strong><br/>
              Stempel/Kürzel · Datum: ${today}
            </div>
          </div>
        </div>

        <div class="ng-footer">
          <span>Anlage Dienstausweis &amp; Übergabe · ${esc(form.caseNumber)}</span>
          <span>Fiktives Job-Anmelde- &amp; Rollenspiel-Dokument · Keine echte Arbeitgeber- oder Behördenurkunde</span>
        </div>
      </div>
    </div>
  `;

  return `<style>${baseCss(opts.bw)}</style>${page1}${page2}`;
}

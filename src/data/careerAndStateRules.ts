export type GermanStateCode =
  | 'BW'
  | 'BY'
  | 'BE'
  | 'BB'
  | 'HB'
  | 'HH'
  | 'HE'
  | 'MV'
  | 'NI'
  | 'NW'
  | 'RP'
  | 'SL'
  | 'SN'
  | 'ST'
  | 'SH'
  | 'TH';

export interface GermanStateRule {
  code: GermanStateCode;
  name: string;
  realschuleLabel: string;
  hauptschuleLabel: string;
  /** Typical max average across Deutsch/Mathe (and HSU/Englisch where applicable) for Realschule */
  realschuleMainMaxAvg: number;
  /** Typical max overall average for Realschule recommendation */
  realschuleOverallMaxAvg: number;
  /** Rule summary shown in UI & printout */
  realschuleRuleText: string;
  /** Short note about Polizei mittlerer Dienst requirements in this state */
  policeNote: string;
  /** Whether a 5 in a main subject blocks Realschule */
  noFiveInMainForRealschule: boolean;
}

export const GERMAN_STATE_RULES: GermanStateRule[] = [
  {
    code: 'BW',
    name: 'Baden-Württemberg',
    realschuleLabel: 'Realschule',
    hauptschuleLabel: 'Werkrealschule / Hauptschule',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert BW: Ø in Deutsch & Mathematik ≤ 3,0 (für klare Empfehlung meist ≤ 2,5) und möglichst keine 5 in den Hauptfächern.',
    policeNote: 'Mittlerer Dienst: i. d. R. Realschulabschluss (bzw. gleichwertig) + Sport-/Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'BY',
    name: 'Bayern',
    realschuleLabel: 'Realschule',
    hauptschuleLabel: 'Mittelschule',
    realschuleMainMaxAvg: 2.66,
    realschuleOverallMaxAvg: 2.8,
    realschuleRuleText:
      'Richtwert Bayern: Für den direkten Übertritt an die Realschule i. d. R. Ø ≤ 2,66 (D/M/HSU). Sonst ggf. Probeunterricht.',
    policeNote: '2. Qualifikationsebene (Polizei BY): Mittlere Reife + Sport- & Einstellungstest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'BE',
    name: 'Berlin',
    realschuleLabel: 'ISS (MSA-Kurs / Realschulniveau)',
    hauptschuleLabel: 'ISS (BBR / Hauptschulniveau)',
    realschuleMainMaxAvg: 2.8,
    realschuleOverallMaxAvg: 2.9,
    realschuleRuleText:
      'Richtwert Berlin: Förderprognose mit Hauptfach-/Gesamtschnitt ca. ≤ 2,8–2,9 für das Mittlere-Reife-Niveau (MSA).',
    policeNote: 'Mittlerer Dienst: mindestens MSA (Mittlerer Schulabschluss) + Sport-/Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'BB',
    name: 'Brandenburg',
    realschuleLabel: 'Oberschule (EBR / FOR)',
    hauptschuleLabel: 'Oberschule (BBR)',
    realschuleMainMaxAvg: 2.9,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Brandenburg: Für die Fachoberschulreife (FOR) bzw. Realschulniveau meist Schnitt ≤ 3,0 und gute Hauptfächer.',
    policeNote: 'Mittlerer Dienst: Fachoberschulreife (FOR) + Sport-/Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'HB',
    name: 'Bremen',
    realschuleLabel: 'Oberschule (MSA-Niveau)',
    hauptschuleLabel: 'Oberschule (BBR-Niveau)',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Bremen: Für das Niveau Mittlerer Schulabschluss (MSA) ca. ≤ 3,0 und keine un-ausgeglichene 5 in Hauptfächern.',
    policeNote: 'Bremen bildet Polizei primär im gehobenen Dienst aus (Abitur/Fachabitur); Justiz/Zoll ggf. mittlerer Dienst.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'HH',
    name: 'Hamburg',
    realschuleLabel: 'Stadtteilschule (MSA-Niveau)',
    hauptschuleLabel: 'Stadtteilschule (ESA-Niveau)',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Hamburg: Für das Mittlere-Schulabschluss-Niveau (MSA) meist solide Leistungen ≤ 3,0 in D/M/E.',
    policeNote: 'Laufbahngruppe 1 (Polizei HH): mindestens MSA + Berufsausbildung oder gute Zeugnisnoten.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'HE',
    name: 'Hessen',
    realschuleLabel: 'Realschule',
    hauptschuleLabel: 'Hauptschule',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Hessen: Für die Realschule empfiehlt sich ein Ø ≤ 3,0 in Deutsch/Mathe/Englisch sowie insgesamt ca. ≤ 3,0.',
    policeNote: 'Hessen stellt bei der Polizei i. d. R. für den gehobenen Dienst ein (Abitur/Fachabi); Alternativen: Feuerwehr, Zoll, Justiz.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'MV',
    name: 'Mecklenburg-Vorpommern',
    realschuleLabel: 'Regionale Schule (Mittlere Reife)',
    hauptschuleLabel: 'Regionale Schule (Berufsreife)',
    realschuleMainMaxAvg: 2.9,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert MV: Für den Realschulbildungsgang (Mittlere Reife) meist Ø ≤ 3,0 und keine 5 in den Kernfächern.',
    policeNote: 'Mittlerer Polizeivollzugsdienst: mindestens Mittlere Reife + Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'NI',
    name: 'Niedersachsen',
    realschuleLabel: 'Realschule',
    hauptschuleLabel: 'Hauptschule',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Niedersachsen: Empfehlung Realschule bei stabilen Leistungen um 3,0 oder besser in den Hauptfächern.',
    policeNote: 'Niedersachsen bildet Polizei im gehobenen Dienst aus (Abitur/Fachabi); Justiz/Zoll/Feuerwehr auch mit Realschule.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'NW',
    name: 'Nordrhein-Westfalen',
    realschuleLabel: 'Realschule',
    hauptschuleLabel: 'Hauptschule',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert NRW: Für die Realschule i. d. R. D/M/E Ø ≤ 3,0 und insgesamt mindestens befriedigende Tendenz.',
    policeNote: 'NRW bildet Polizei im gehobenen Dienst aus (Abitur/Fachabi/Meister); mit Realschule z. B. Justiz, Zoll, Feuerwehr.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'RP',
    name: 'Rheinland-Pfalz',
    realschuleLabel: 'Realschule plus (Sekundarabschluss I)',
    hauptschuleLabel: 'Realschule plus (Berufsreife)',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert RLP: Für den Realschulbildungsgang (Sek I) meist Ø ≤ 3,0 in den Hauptfächern ohne un-ausgeglichene 5.',
    policeNote: 'RLP Polizei über Studium (FH-Reife/Abitur); mittlerer Dienst z. B. bei Zoll, Justiz & Bundespolizei.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'SL',
    name: 'Saarland',
    realschuleLabel: 'Gemeinschaftsschule (Mittlerer Abschluss)',
    hauptschuleLabel: 'Gemeinschaftsschule (Hauptschulabschluss)',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert Saarland: Für das Niveau Mittlerer Bildungsabschluss i. d. R. Ø ≤ 3,0 und keine 5 in D/M.',
    policeNote: 'Bundespolizei (mittlerer Dienst): ab Mittlerem Bildungsabschluss + Auswahlverfahren.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'SN',
    name: 'Sachsen',
    realschuleLabel: 'Oberschule (Realschulbildungsgang)',
    hauptschuleLabel: 'Oberschule (Hauptschulbildungsgang)',
    realschuleMainMaxAvg: 2.7,
    realschuleOverallMaxAvg: 2.8,
    realschuleRuleText:
      'Richtwert Sachsen: Für den Realschulbildungsgang häufig Ø ≤ 2,7–2,8 in D/M und solide Noten in den Nebenfächern.',
    policeNote: 'Polizeimeister-Ausbildung (mittlerer Dienst): Realschulabschluss + Sport-/Einstellungstest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'ST',
    name: 'Sachsen-Anhalt',
    realschuleLabel: 'Sekundarschule (Realschulabschluss)',
    hauptschuleLabel: 'Sekundarschule (Hauptschulabschluss)',
    realschuleMainMaxAvg: 2.8,
    realschuleOverallMaxAvg: 2.9,
    realschuleRuleText:
      'Richtwert Sachsen-Anhalt: Für den Realschulabschluss-Zweig meist Ø ≤ 2,8–2,9 und keine 5 in Hauptfächern.',
    policeNote: 'Mittlerer Polizeivollzugsdienst: mindestens Realschulabschluss + Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'SH',
    name: 'Schleswig-Holstein',
    realschuleLabel: 'Gemeinschaftsschule (MSA)',
    hauptschuleLabel: 'Gemeinschaftsschule (ESA)',
    realschuleMainMaxAvg: 3.0,
    realschuleOverallMaxAvg: 3.0,
    realschuleRuleText:
      'Richtwert SH: Für den Mittleren Schulabschluss (MSA) meist solide Noten ≤ 3,0 in D/M/E.',
    policeNote: 'Mittlerer Dienst (Laufbahngruppe 1.2): mindestens MSA + Sport- & Auswahltest.',
    noFiveInMainForRealschule: true,
  },
  {
    code: 'TH',
    name: 'Thüringen',
    realschuleLabel: 'Regelschule (Realschulabschluss)',
    hauptschuleLabel: 'Regelschule (Hauptschulabschluss)',
    realschuleMainMaxAvg: 2.8,
    realschuleOverallMaxAvg: 2.9,
    realschuleRuleText:
      'Richtwert Thüringen: Für den Realschulabschluss-Zweig i. d. R. Ø ≤ 2,8–2,9 in den Hauptfächern.',
    policeNote: 'Mittlerer Dienst (Polizei TH): mindestens Realschulabschluss + Sport-/Einstellungstest.',
    noFiveInMainForRealschule: true,
  },
];

export type CareerTrackLevel = 'hauptschule' | 'realschule' | 'realschule_strong';

export interface OfficialCareer {
  id: string;
  title: string;
  category:
    | 'Öffentlicher Dienst & Sicherheit'
    | 'Handwerk & Technik'
    | 'Gesundheit & Soziales'
    | 'Wirtschaft & Verwaltung'
    | 'Handel & Logistik'
    | 'Gastronomie & Natur';
  minTrack: CareerTrackLevel;
  maxOverallAvg: number;
  maxMainAvg?: number;
  maxAllowedFive: number;
  duration: string;
  shortDesc: string;
  authorityType: string;
  keySubjects: string[];
}

export const OFFICIAL_CAREERS: OfficialCareer[] = [
  // ---- ÖFFENTLICHER DIENST & SICHERHEIT (offizielle Laufbahnen / Behörden) ----
  {
    id: 'polizist',
    title: 'Polizist / Polizistin (mittlerer Dienst / Bundespolizei)',
    category: 'Öffentlicher Dienst & Sicherheit',
    minTrack: 'realschule',
    maxOverallAvg: 3.1,
    maxMainAvg: 3.2,
    maxAllowedFive: 0,
    duration: '2,5–3 Jahre',
    shortDesc: 'Schutz & Sicherheit für Bürger; erfordert Sport-, Deutsch- & Auswahltest (je nach Bundesland Landes- oder Bundespolizei).',
    authorityType: 'Beamtenausbildung',
    keySubjects: ['Deutsch', 'Sport', 'Gemeinschaftskunde'],
  },
  {
    id: 'justizvollzug',
    title: 'Justizvollzugsbeamte/r (allgemeiner Vollzugsdienst)',
    category: 'Öffentlicher Dienst & Sicherheit',
    minTrack: 'realschule',
    maxOverallAvg: 3.4,
    maxAllowedFive: 0,
    duration: '2 Jahre',
    shortDesc: 'Aufsicht und Betreuung in Justizvollzugsanstalten; staatlicher Vorbereitungsdienst.',
    authorityType: 'Öffentlicher Dienst',
    keySubjects: ['Deutsch', 'Sport'],
  },
  {
    id: 'zoll',
    title: 'Zollbeamte/r (mittlerer Dienst)',
    category: 'Öffentlicher Dienst & Sicherheit',
    minTrack: 'realschule',
    maxOverallAvg: 2.9,
    maxMainAvg: 3.0,
    maxAllowedFive: 0,
    duration: '2 Jahre',
    shortDesc: 'Kontrolle an Grenzen, Flughäfen & gegen Schwarzarbeit; bundesweite Beamtenausbildung beim Zoll.',
    authorityType: 'Bundesbehörde',
    keySubjects: ['Deutsch', 'Mathematik', 'Englisch'],
  },
  {
    id: 'feuerwehr',
    title: 'Berufsfeuerwehrmann / -frau (Brandmeisteranwärter/in)',
    category: 'Öffentlicher Dienst & Sicherheit',
    minTrack: 'realschule',
    maxOverallAvg: 3.3,
    maxAllowedFive: 0,
    duration: '1,5–3 Jahre',
    shortDesc: 'Retten, Löschen, Bergen, Schützen; oft über handwerkliche Vorbildung oder Direkteinstieg + Sporttest.',
    authorityType: 'Öffentlicher Dienst',
    keySubjects: ['Sport', 'Physik', 'Technik'],
  },
  {
    id: 'bundeswehr-fw',
    title: 'Soldat/in im Fachdienst / Bundeswehr-Ausbildung',
    category: 'Öffentlicher Dienst & Sicherheit',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.8,
    maxAllowedFive: 1,
    duration: '2–3 Jahre',
    shortDesc: 'Staatlich anerkannte Berufsausbildungen (z. B. Technik, Logistik, Sanität) mit Eignungstest ab 17 Jahren.',
    authorityType: 'Bundesbehörde',
    keySubjects: ['Sport', 'Mathematik'],
  },
  {
    id: 'verwaltung',
    title: 'Verwaltungsfachangestellte/r (Rathaus / Landratsamt)',
    category: 'Wirtschaft & Verwaltung',
    minTrack: 'realschule',
    maxOverallAvg: 2.9,
    maxMainAvg: 3.0,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Anträge, Bürgerbüro und Gesetzestexte bei Stadt, Gemeinde oder Landkreis.',
    authorityType: 'Öffentlicher Dienst',
    keySubjects: ['Deutsch', 'Gemeinschaftskunde', 'Mathematik'],
  },

  // ---- HANDWERK & TECHNIK (ab Klasse 9 / Hauptschulabschluss & Realschule) ----
  {
    id: 'kfz',
    title: 'Kfz-Mechatroniker/in',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.6,
    maxAllowedFive: 1,
    duration: '3,5 Jahre',
    shortDesc: 'Autos, E-Fahrzeuge und Motoren prüfen, reparieren und warten (HWK/IHK).',
    authorityType: 'HWK / IHK',
    keySubjects: ['Mathematik', 'Physik', 'Technik'],
  },
  {
    id: 'elektroniker',
    title: 'Elektroniker/in (Energie- & Gebäudetechnik)',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.4,
    maxAllowedFive: 0,
    duration: '3,5 Jahre',
    shortDesc: 'Stromleitungen, Smart-Home-Systeme und Schaltschränke installieren.',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Physik'],
  },
  {
    id: 'shk',
    title: 'Anlagenmechaniker/in für Sanitär-, Heizungs- & Klimatechnik',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.8,
    maxAllowedFive: 1,
    duration: '3,5 Jahre',
    shortDesc: 'Wärmepumpen, Heizungen, Wasserleitungen und Bäder montieren.',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Physik', 'Technik'],
  },
  {
    id: 'tischler',
    title: 'Tischler/in (Schreiner/in)',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.9,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Möbel, Türen, Fenster und Innenausbau präzise aus Holz fertigen.',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Technik', 'Kunst'],
  },
  {
    id: 'metallbauer',
    title: 'Metallbauer/in (Konstruktionstechnik)',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.0,
    maxAllowedFive: 1,
    duration: '3,5 Jahre',
    shortDesc: 'Geländer, Stahlkonstruktionen und Maschinenbauteile schweißen & fertigen.',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Technik'],
  },
  {
    id: 'maler',
    title: 'Maler/in & Lackierer/in',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.1,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Wände, Fassaden und Fahrzeuge gestalten, streichen und schützen.',
    authorityType: 'HWK',
    keySubjects: ['Kunst', 'Mathematik'],
  },
  {
    id: 'maurer',
    title: 'Maurer/in / Baugeräteführer/in',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.2,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Rohbauten, Wände und Fundamente erstellen — gefragter Bauberuf.',
    authorityType: 'HWK / IHK',
    keySubjects: ['Mathematik', 'Sport'],
  },
  {
    id: 'dachdecker',
    title: 'Dachdecker/in',
    category: 'Handwerk & Technik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.1,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Dächer decken, dämmen und Solaranlagen montieren (schwindelfrei).',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Sport'],
  },
  {
    id: 'fachinformatiker',
    title: 'Fachinformatiker/in (Systemintegration / Anwendungsentwicklung)',
    category: 'Handwerk & Technik',
    minTrack: 'realschule_strong',
    maxOverallAvg: 2.6,
    maxMainAvg: 2.7,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Netzwerke, Server und Software entwickeln & betreuen.',
    authorityType: 'IHK',
    keySubjects: ['Mathematik', 'Englisch', 'Physik'],
  },
  {
    id: 'mechatroniker-ind',
    title: 'Mechatroniker/in (Industrie)',
    category: 'Handwerk & Technik',
    minTrack: 'realschule',
    maxOverallAvg: 2.9,
    maxMainAvg: 3.0,
    maxAllowedFive: 0,
    duration: '3,5 Jahre',
    shortDesc: 'Roboter, Anlagen und Steuerungssysteme in der Industrie aufbauen & warten.',
    authorityType: 'IHK',
    keySubjects: ['Mathematik', 'Physik', 'Technik'],
  },

  // ---- GESUNDHEIT & SOZIALES ----
  {
    id: 'pflegehilfe',
    title: 'Pflegefachhelfer/in / Krankenpflegehelfer/in',
    category: 'Gesundheit & Soziales',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.9,
    maxAllowedFive: 1,
    duration: '1–2 Jahre',
    shortDesc: 'Praktischer Einstieg in Krankenhaus oder Pflege — später auf Pflegefachkraft ausbaubar.',
    authorityType: 'Staatlich anerkannt',
    keySubjects: ['Biologie', 'Deutsch'],
  },
  {
    id: 'notfallsanitaeter',
    title: 'Notfallsanitäter/in (Rettungsdienst)',
    category: 'Gesundheit & Soziales',
    minTrack: 'realschule',
    maxOverallAvg: 3.0,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Lebensrettende Einsätze im Rettungswagen; sehr verantwortungsvoll & teamorientiert.',
    authorityType: 'Staatlich anerkannt',
    keySubjects: ['Biologie', 'Deutsch', 'Sport'],
  },
  {
    id: 'mfa',
    title: 'Medizinische/r Fachangestellte/r (MFA)',
    category: 'Gesundheit & Soziales',
    minTrack: 'realschule',
    maxOverallAvg: 3.2,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Patienten betreuen, Untersuchungen vorbereiten & Praxis organisieren.',
    authorityType: 'Ärztekammer',
    keySubjects: ['Biologie', 'Deutsch'],
  },
  {
    id: 'zfa',
    title: 'Zahnmedizinische/r Fachangestellte/r (ZFA)',
    category: 'Gesundheit & Soziales',
    minTrack: 'hauptschule',
    maxOverallAvg: 3.6,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'In der Zahnarztpraxis assistieren, Termine planen & Prophylaxe unterstützen.',
    authorityType: 'Zahnärztekammer',
    keySubjects: ['Biologie', 'Deutsch'],
  },
  {
    id: 'friseur',
    title: 'Friseur / Friseurin',
    category: 'Gesundheit & Soziales',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.1,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Haarschnitte, Styling, Farbe und Kundenberatung im Salon.',
    authorityType: 'HWK',
    keySubjects: ['Kunst', 'Deutsch'],
  },

  // ---- HANDEL, LOGISTIK & WIRTSCHAFT ----
  {
    id: 'verkaeufer',
    title: 'Verkäufer/in (Einzelhandel)',
    category: 'Handel & Logistik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.0,
    maxAllowedFive: 1,
    duration: '2 Jahre',
    shortDesc: 'Waren präsentieren, beraten und kassieren (um 1 Jahr zum Kaufmann/-frau erweiterbar).',
    authorityType: 'IHK',
    keySubjects: ['Deutsch', 'Mathematik'],
  },
  {
    id: 'fachlagerist',
    title: 'Fachlagerist/in',
    category: 'Handel & Logistik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.0,
    maxAllowedFive: 1,
    duration: '2 Jahre',
    shortDesc: 'Lieferungen prüfen, kommissionieren und versenden (Stapler & Scanner).',
    authorityType: 'IHK',
    keySubjects: ['Mathematik', 'Sport'],
  },
  {
    id: 'berufskraftfahrer',
    title: 'Berufskraftfahrer/in (Lkw / Bus)',
    category: 'Handel & Logistik',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.0,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Waren oder Fahrgäste sicher ans Ziel bringen inkl. Fahrzeugtechnik.',
    authorityType: 'IHK',
    keySubjects: ['Geografie', 'Mathematik'],
  },
  {
    id: 'buerokaufmann',
    title: 'Kaufmann / Kauffrau für Büromanagement',
    category: 'Wirtschaft & Verwaltung',
    minTrack: 'realschule',
    maxOverallAvg: 3.1,
    maxMainAvg: 3.2,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'E-Mails, Rechnungen, Termine und Kundenbetreuung im Büro.',
    authorityType: 'IHK',
    keySubjects: ['Deutsch', 'Mathematik', 'Englisch'],
  },
  {
    id: 'industriekaufmann',
    title: 'Industriekaufmann / -frau',
    category: 'Wirtschaft & Verwaltung',
    minTrack: 'realschule_strong',
    maxOverallAvg: 2.6,
    maxMainAvg: 2.7,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Einkauf, Vertrieb, Buchhaltung und Personalwesen in Industriebetrieben.',
    authorityType: 'IHK',
    keySubjects: ['Mathematik', 'Deutsch', 'Englisch'],
  },
  {
    id: 'bankkaufmann',
    title: 'Bankkaufmann / -frau',
    category: 'Wirtschaft & Verwaltung',
    minTrack: 'realschule_strong',
    maxOverallAvg: 2.5,
    maxMainAvg: 2.6,
    maxAllowedFive: 0,
    duration: '2,5–3 Jahre',
    shortDesc: 'Kunden zu Konten, Sparen und Finanzierungen bei Banken & Sparkassen beraten.',
    authorityType: 'IHK',
    keySubjects: ['Mathematik', 'Deutsch', 'Englisch'],
  },

  // ---- GASTRONOMIE & NATUR ----
  {
    id: 'baecker',
    title: 'Bäcker/in / Konditor/in',
    category: 'Gastronomie & Natur',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.1,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Brot, Brötchen, Gebäck und Torten handwerklich herstellen.',
    authorityType: 'HWK',
    keySubjects: ['Mathematik', 'Chemie'],
  },
  {
    id: 'koch',
    title: 'Koch / Köchin',
    category: 'Gastronomie & Natur',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.0,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Menüs planen, frisch kochen und Küche im Team organisieren.',
    authorityType: 'IHK',
    keySubjects: ['Deutsch', 'Mathematik'],
  },
  {
    id: 'gaertner',
    title: 'Gärtner/in (Garten- & Landschaftsbau)',
    category: 'Gastronomie & Natur',
    minTrack: 'hauptschule',
    maxOverallAvg: 4.1,
    maxAllowedFive: 1,
    duration: '3 Jahre',
    shortDesc: 'Parks, Gärten, Terrassen und Pflanzenanlagen draußen gestalten.',
    authorityType: 'Landwirtschaftskammer',
    keySubjects: ['Biologie', 'Sport'],
  },
  {
    id: 'tierpfleger',
    title: 'Tierpfleger/in (Tierheim / Tierklinik)',
    category: 'Gastronomie & Natur',
    minTrack: 'realschule',
    maxOverallAvg: 3.1,
    maxAllowedFive: 0,
    duration: '3 Jahre',
    shortDesc: 'Tiere füttern, pflegen und artgerechte Unterkünfte betreuen.',
    authorityType: 'IHK',
    keySubjects: ['Biologie', 'Deutsch'],
  },
];

export interface TrackEvaluation {
  status: 'good' | 'borderline' | 'hauptschule';
  headline: string;
  explanation: string;
  realschulePossible: boolean;
  realschuleStrong: boolean;
  mainAvg: number | null;
  mainSubjectsFound: string[];
}

export function evaluateRealschule(
  stateRule: GermanStateRule,
  overallAvg: number | null,
  mainAvg: number | null,
  mainSubjectsFound: string[],
  mainFives: number,
  mainSixes: number,
  totalFives: number,
  totalSixes: number
): TrackEvaluation {
  if (overallAvg === null) {
    return {
      status: 'borderline',
      headline: 'Noch keine Noten eingetragen',
      explanation: `Trage Noten ein, um eine Einschätzung für ${stateRule.name} (${stateRule.realschuleLabel}) zu erhalten.`,
      realschulePossible: false,
      realschuleStrong: false,
      mainAvg: null,
      mainSubjectsFound,
    };
  }

  const effectiveMainAvg = mainAvg ?? overallAvg;
  const blockedBySix = mainSixes > 0 || totalSixes > 0;
  const blockedByMainFive = stateRule.noFiveInMainForRealschule && mainFives > 0;

  if (
    !blockedBySix &&
    !blockedByMainFive &&
    effectiveMainAvg <= stateRule.realschuleMainMaxAvg &&
    overallAvg <= stateRule.realschuleOverallMaxAvg &&
    totalFives <= 1
  ) {
    const strong = overallAvg <= 2.55 && effectiveMainAvg <= 2.65 && totalFives === 0;
    return {
      status: 'good',
      headline: strong
        ? `Sehr gute Chancen für die ${stateRule.realschuleLabel}`
        : `Gute Chancen für die ${stateRule.realschuleLabel}`,
      explanation: `${stateRule.realschuleRuleText} Mit einem Gesamtschnitt von ${overallAvg
        .toFixed(2)
        .replace('.', ',')}${
        mainAvg !== null ? ` und Hauptfach-Schnitt ${mainAvg.toFixed(2).replace('.', ',')}` : ''
      } liegst du im Zielbereich für ${stateRule.name}.`,
      realschulePossible: true,
      realschuleStrong: strong,
      mainAvg,
      mainSubjectsFound,
    };
  }

  if (
    !blockedBySix &&
    effectiveMainAvg <= stateRule.realschuleMainMaxAvg + 0.45 &&
    overallAvg <= stateRule.realschuleOverallMaxAvg + 0.45 &&
    totalFives <= 1
  ) {
    return {
      status: 'borderline',
      headline: `Knapp / ggf. mit Ausgleich (${stateRule.realschuleLabel})`,
      explanation: `In ${stateRule.name} ist der Übergang auf die ${stateRule.realschuleLabel} aktuell grenzwertig (z. B. durch einzelne 4er/5er oder knapp über ${stateRule.realschuleMainMaxAvg
        .toFixed(2)
        .replace('.', ',')}). Mit einer Verbesserung um 1 Notenstufe in den Hauptfächern oder einem Ausgleich klappt es deutlich leichter.`,
      realschulePossible: false,
      realschuleStrong: false,
      mainAvg,
      mainSubjectsFound,
    };
  }

  return {
    status: 'hauptschule',
    headline: `Aktuell eher ${stateRule.hauptschuleLabel}`,
    explanation: `Nach den Richtwerten für ${stateRule.name} reicht der aktuelle Stand (Gesamt ${overallAvg
      .toFixed(2)
      .replace('.', ',')}${
      totalFives > 0 ? `, ${totalFives}× Note 5` : ''
    }${
      totalSixes > 0 ? `, ${totalSixes}× Note 6` : ''
    }) momentan nicht für eine direkte Empfehlung auf die ${stateRule.realschuleLabel}. Trotzdem gibt es viele starke offizielle Ausbildungen ab Klasse 9 (siehe Rückseite!).`,
    realschulePossible: false,
    realschuleStrong: false,
    mainAvg,
    mainSubjectsFound,
  };
}

export function filterEligibleCareers(
  overallAvg: number | null,
  mainAvg: number | null,
  totalFives: number,
  totalSixes: number,
  trackEval: TrackEvaluation
): OfficialCareer[] {
  if (overallAvg === null || totalSixes > 0) {
    return [];
  }
  const effectiveMainAvg = mainAvg ?? overallAvg;
  return OFFICIAL_CAREERS.filter((c) => {
    if (totalFives > c.maxAllowedFive) return false;
    if (overallAvg > c.maxOverallAvg) return false;
    if (c.maxMainAvg !== undefined && effectiveMainAvg > c.maxMainAvg) return false;
    if (c.minTrack === 'realschule' && !trackEval.realschulePossible) return false;
    if (c.minTrack === 'realschule_strong' && !trackEval.realschuleStrong) return false;
    return true;
  });
}

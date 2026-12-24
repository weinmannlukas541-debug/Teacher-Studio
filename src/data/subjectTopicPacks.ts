import {
  buildTopicBoardNote,
  buildTopicExamTopics,
  buildTopicKlassenarbeit,
  buildTopicKurztests,
  buildTopicWorksheets,
  SubjectCategoryName,
  TopicPackSpec,
} from './subjectTopicPacksTypes';
import { TOPIC_PACKS_PART_1 } from './subjectTopicPacksData1';
import { TOPIC_PACKS_PART_2 } from './subjectTopicPacksData2';
import { TOPIC_PACKS_GRADE_6 } from './subjectTopicPacksGrade6';
import { TOPIC_PACKS_EXTRA_1 } from './subjectTopicPacksExtra1';
import { TOPIC_PACKS_EXTRA_2 } from './subjectTopicPacksExtra2';
import { TOPIC_PACKS_EXTRA_3 } from './subjectTopicPacksExtra3';
import { TOPIC_PACKS_EXTRA_4 } from './subjectTopicPacksExtra4';
import { TOPIC_PACKS_DETECTIVE } from './subjectTopicPacksDetective';

export type {
  SubjectCategoryName,
  TopicPackSpec,
  TopicOpenTaskSpec,
  TopicBoardNote,
  TopicExamTopicsOverview,
} from './subjectTopicPacksTypes';
export {
  buildTopicWorksheets,
  buildTopicKurztests,
  buildTopicKlassenarbeit,
  buildTopicBoardNote,
  buildTopicExamTopics,
};

export const SUBJECT_CATEGORIES: {
  id: SubjectCategoryName;
  label: string;
  accentHex: string;
  tagline: string;
}[] = [
  {
    id: 'Mathematik',
    label: 'Mathematik',
    accentHex: '#0284c7',
    tagline: 'Brüche, Dezimalzahlen, Winkel, Volumen, Daten, Parabeln & mehr',
  },
  {
    id: 'Deutsch',
    label: 'Deutsch',
    accentHex: '#dc2626',
    tagline: 'Wortarten, Fabeln, Berichte, Balladen, Passiv, Medien & Lyrik',
  },
  {
    id: 'Englisch',
    label: 'Englisch',
    accentHex: '#7c3aed',
    tagline: 'Farben, Zahlen, Tenses, Modals, Relatives, Gerund, Conditionals & UK/USA',
  },
  {
    id: 'Biologie',
    label: 'Biologie',
    accentHex: '#15803d',
    tagline: 'Säugetiere, Blüten, Zellen, Ernährung, Sinne, Evolution & Genetik',
  },
  {
    id: 'Physik',
    label: 'Physik',
    accentHex: '#d97706',
    tagline: 'Magnetschwebebahn, Akustik, Optik, Dichte, Induktion & Atomphysik',
  },
  {
    id: 'Chemie',
    label: 'Chemie',
    accentHex: '#0f766e',
    tagline: 'Labor & Wasser, Luft, Metalle, Bindungen, Säuren & Elektrochemie',
  },
  {
    id: 'Geschichte',
    label: 'Geschichte',
    accentHex: '#b45309',
    tagline: 'Steinzeit, Antike, Mittelalter, Neuzeit, Weltkriege, Kalter Krieg & EU',
  },
  {
    id: 'Geografie',
    label: 'Geografie',
    accentHex: '#059669',
    tagline: 'Deutschland, Agrarräume, Regenwald, Megacitys, Demografie & Klima',
  },
  {
    id: 'Wirtschaft',
    label: 'Wirtschaft',
    accentHex: '#0369a1',
    tagline: 'Bedürfnisse, Markt & Preis, Berufe, Bewerbung, Geld & Haushaltsplan',
  },
  {
    id: 'Gemeinschaftskunde',
    label: 'Gemeinschaftskunde',
    accentHex: '#4f46e5',
    tagline: 'Demokratie & Grundrechte, Gemeinde, Wahlen, Parteien, Medien & Recht',
  },
  {
    id: 'Kunst',
    label: 'Kunst',
    accentHex: '#db2777',
    tagline: 'Farbenlehre, Perspektive, Zeichnen & Schattierung, Komposition & Epochen',
  },
  {
    id: 'Technik',
    label: 'Technik',
    accentHex: '#ea580c',
    tagline: 'Werkstatt & Holz, Technisches Zeichnen, Elektronik, Metalle & Maschinen',
  },
  {
    id: 'AES',
    label: 'AES',
    accentHex: '#0d9488',
    tagline: 'Küchenhygiene, Ernährungspyramide, Konsum & Siegel, Textilien & Pflege',
  },
  {
    id: 'Klassenlehrerstunde',
    label: 'Klassenlehrerstunde',
    accentHex: '#0284c7',
    tagline: 'Klassenrat, Klassengemeinschaft, Lernmethoden, Feedback & Konfliktlösung',
  },
  {
    id: 'Aufgaben für Langeweile',
    label: 'Aufgaben für Langeweile',
    accentHex: '#d97706',
    tagline: 'Logikrätsel, Wortspiele, Kreativ-Challenges & gemischte Quiz-Runden',
  },
  {
    id: 'Detektivrätsel',
    label: 'Detektivrätsel',
    accentHex: '#334155',
    tagline: '10 Kriminalfälle: Alibi-Checks, Geheimcodes, Logik & Spurensuche',
  },
  {
    id: 'Musik',
    label: 'Musik',
    accentHex: '#9333ea',
    tagline: 'Notenlehre, Rhythmus & Dynamik, Instrumentenkunde, Epochen & Popmusik',
  },
];

export const SUBJECT_TOPIC_PACKS: TopicPackSpec[] = [
  ...TOPIC_PACKS_GRADE_6,
  ...TOPIC_PACKS_PART_1,
  ...TOPIC_PACKS_EXTRA_1,
  ...TOPIC_PACKS_PART_2,
  ...TOPIC_PACKS_EXTRA_2,
  ...TOPIC_PACKS_EXTRA_3,
  ...TOPIC_PACKS_EXTRA_4,
  ...TOPIC_PACKS_DETECTIVE,
];

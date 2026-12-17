import {
  buildTopicKlassenarbeit,
  buildTopicKurztests,
  buildTopicWorksheets,
  SubjectCategoryName,
  TopicPackSpec,
} from './subjectTopicPacksTypes';
import { TOPIC_PACKS_PART_1 } from './subjectTopicPacksData1';
import { TOPIC_PACKS_PART_2 } from './subjectTopicPacksData2';
import { TOPIC_PACKS_GRADE_6 } from './subjectTopicPacksGrade6';

export type { SubjectCategoryName, TopicPackSpec, TopicOpenTaskSpec } from './subjectTopicPacksTypes';
export { buildTopicWorksheets, buildTopicKurztests, buildTopicKlassenarbeit };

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
    tagline: 'Brüche, Dezimalzahlen, Winkel, Prozente, Gleichungen & Geometrie',
  },
  {
    id: 'Deutsch',
    label: 'Deutsch',
    accentHex: '#dc2626',
    tagline: 'Wortarten, Fabeln, Berichte, Rechtschreibung, Erörterung & Lyrik',
  },
  {
    id: 'Englisch',
    label: 'Englisch',
    accentHex: '#7c3aed',
    tagline: 'Tenses, Future & Modals, Adjectives, Conditionals, Passive & Media',
  },
  {
    id: 'Biologie',
    label: 'Biologie',
    accentHex: '#15803d',
    tagline: 'Säugetiere, Blütenpflanzen, Zellen, Fotosynthese, Wald & Genetik',
  },
  {
    id: 'Physik',
    label: 'Physik',
    accentHex: '#d97706',
    tagline: 'Magnetschwebebahn, Akustik, Optik, Elektrik, Mechanik & Energie',
  },
  {
    id: 'Chemie',
    label: 'Chemie',
    accentHex: '#0f766e',
    tagline: 'Labor & Wasser (Kl. 6), Stofftrennung, Atombau, Reaktionen & Organik',
  },
  {
    id: 'Geschichte',
    label: 'Geschichte',
    accentHex: '#b45309',
    tagline: 'Steinzeit & Ägypten, Antike, Mittelalter, Revolution & Weimar/NS',
  },
  {
    id: 'Geografie',
    label: 'Geografie',
    accentHex: '#059669',
    tagline: 'Deutschland & Europa, Karten, Klima, Tektonik & Nachhaltigkeit',
  },
];

export const SUBJECT_TOPIC_PACKS: TopicPackSpec[] = [
  ...TOPIC_PACKS_GRADE_6,
  ...TOPIC_PACKS_PART_1,
  ...TOPIC_PACKS_PART_2,
];

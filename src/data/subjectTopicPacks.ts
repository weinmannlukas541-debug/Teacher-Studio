import {
  buildTopicKlassenarbeit,
  buildTopicKurztests,
  buildTopicWorksheets,
  SubjectCategoryName,
  TopicPackSpec,
} from './subjectTopicPacksTypes';
import { TOPIC_PACKS_PART_1 } from './subjectTopicPacksData1';
import { TOPIC_PACKS_PART_2 } from './subjectTopicPacksData2';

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
    tagline: 'Brüche, Prozente, Gleichungen, Funktionen & Geometrie',
  },
  {
    id: 'Deutsch',
    label: 'Deutsch',
    accentHex: '#dc2626',
    tagline: 'Grammatik, Rechtschreibung, Kurzgeschichten, Erörterung & Lyrik',
  },
  {
    id: 'Englisch',
    label: 'Englisch',
    accentHex: '#7c3aed',
    tagline: 'Tenses, Conditionals, Passive, Reported Speech & Environment',
  },
  {
    id: 'Biologie',
    label: 'Biologie',
    accentHex: '#15803d',
    tagline: 'Zellen, Fotosynthese, Kreislauf, Waldökologie & Genetik',
  },
  {
    id: 'Physik',
    label: 'Physik',
    accentHex: '#d97706',
    tagline: 'Optik, Elektrik, Mechanik, Kräfte & Energie',
  },
  {
    id: 'Chemie',
    label: 'Chemie',
    accentHex: '#0f766e',
    tagline: 'Stofftrennung, Atombau, Reaktionen, Säuren/Basen & Organik',
  },
  {
    id: 'Geschichte',
    label: 'Geschichte',
    accentHex: '#b45309',
    tagline: 'Antike, Mittelalter, Revolution, Industrialisierung & Weimar/NS',
  },
  {
    id: 'Geografie',
    label: 'Geografie',
    accentHex: '#059669',
    tagline: 'Karten/Gradnetz, Klima, Tektonik, Globalisierung & Nachhaltigkeit',
  },
];

export const SUBJECT_TOPIC_PACKS: TopicPackSpec[] = [
  ...TOPIC_PACKS_PART_1,
  ...TOPIC_PACKS_PART_2,
];

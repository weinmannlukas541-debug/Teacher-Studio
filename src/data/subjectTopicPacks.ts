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
];

export const SUBJECT_TOPIC_PACKS: TopicPackSpec[] = [
  ...TOPIC_PACKS_GRADE_6,
  ...TOPIC_PACKS_PART_1,
  ...TOPIC_PACKS_EXTRA_1,
  ...TOPIC_PACKS_PART_2,
  ...TOPIC_PACKS_EXTRA_2,
];

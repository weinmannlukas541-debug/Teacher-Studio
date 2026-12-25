export type WorkbookSubject =
  | 'Mathematik'
  | 'Deutsch'
  | 'Englisch'
  | 'Biologie'
  | 'Physik'
  | 'Chemie'
  | 'Geschichte'
  | 'Geografie';

export interface WorkbookMerkeBox {
  heading: string;
  text: string;
  formula?: string;
}

export interface WorkbookFillBlankLine {
  before: string;
  answer: string;
  after?: string;
  widthChars?: number;
}

export interface WorkbookTaskBase {
  id: string;
  number: number;
  title: string;
  instruction: string;
  points: number;
  level: 'Basis' | 'Standard' | 'Knobelei';
}

export interface WorkbookFillBlankTask extends WorkbookTaskBase {
  kind: 'fillBlank';
  wordBank?: string[];
  lines: WorkbookFillBlankLine[];
}

export interface WorkbookMultipleChoiceTask extends WorkbookTaskBase {
  kind: 'multipleChoice';
  items: {
    question: string;
    options: string[];
    correctIndex: number;
  }[];
}

export interface WorkbookTrueFalseTask extends WorkbookTaskBase {
  kind: 'trueFalse';
  items: {
    statement: string;
    isTrue: boolean;
    correction?: string;
  }[];
}

export interface WorkbookMatchingTask extends WorkbookTaskBase {
  kind: 'matching';
  leftItems: string[];
  rightItems: string[];
  /** For each left index i, the matching right letter (e.g. 'B') */
  solutions: string[];
}

export interface WorkbookTableTask extends WorkbookTaskBase {
  kind: 'table';
  headers: string[];
  /** Empty string '' renders a writable input / blank print cell */
  rows: { cells: string[]; solutions: string[] }[];
}

export interface WorkbookOpenLinesTask extends WorkbookTaskBase {
  kind: 'openLines';
  lineCount: number;
  lineStyle: 'lined' | 'grid';
  solution: string;
  starterPrompt?: string;
}

export interface WorkbookCalcGridTask extends WorkbookTaskBase {
  kind: 'calcGrid';
  problems: {
    expr: string;
    answer: string;
  }[];
  gridRows?: number;
}

export interface WorkbookDrawingTask extends WorkbookTaskBase {
  kind: 'drawingBox';
  heightPx: number;
  grid: boolean;
  hint: string;
  solutionNote: string;
}

export type WorkbookTask =
  | WorkbookFillBlankTask
  | WorkbookMultipleChoiceTask
  | WorkbookTrueFalseTask
  | WorkbookMatchingTask
  | WorkbookTableTask
  | WorkbookOpenLinesTask
  | WorkbookCalcGridTask
  | WorkbookDrawingTask;

export interface WorkbookPage {
  id: string;
  pageNumber: number;
  unitTag: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  merke: WorkbookMerkeBox;
  /** Optional embedded diagram ID from sexEdDiagrams.ts (blank labeling sheet) */
  sexEdDiagramId?: string;
  tasks: WorkbookTask[];
}

export interface Workbook {
  id: string;
  subject: WorkbookSubject;
  seriesLabel: string;
  title: string;
  subtitle: string;
  gradeRange: string;
  bandNumber: string;
  accentHex: string;
  accentDarkHex: string;
  accentLightHex: string;
  badgeText: string;
  coverImage?: string;
  coverImageScale?: number;
  coverImagePosition?: string;
  coverSvgKey?: 'geschichte' | 'geografie';
  editionLabel: string;
  features: string[];
  pages: WorkbookPage[];
}

export interface WorkbookCustomMeta {
  schoolName?: string;
  className?: string;
  schoolYear?: string;
  customSubtitle?: string;
  customCoverDataUrl?: string;
}

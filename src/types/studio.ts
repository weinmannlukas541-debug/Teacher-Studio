export type ModuleId =
  | 'dashboard'
  | 'documents'
  | 'worksheets'
  | 'exams'
  | 'spreadsheets'
  | 'presentations'
  | 'lessons'
  | 'classes'
  | 'students'
  | 'grades'
  | 'reportAverage'
  | 'certificates'
  | 'calendar'
  | 'tasks'
  | 'media'
  | 'pdf'
  | 'templates'
  | 'kurztests'
  | 'klassenarbeiten'
  | 'books'
  | 'workbooks'
  | 'liveBoard'
  | 'classbook'
  | 'printshop'
  | 'printerTester'
  | 'extras'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export interface TeacherSettings {
  teacherName: string;
  schoolName: string;
  defaultSubject: string;
  theme: ThemeMode;
  accentColor: string;
  gradingSystem: '1-6' | '0-15' | 'percent';
  aiProvider?: 'default' | 'llama_cpp';
  llamaBaseUrl?: string;
  llamaModel?: string;
  llamaTemperature?: number;
}

export interface StudioFolder {
  id: string;
  name: string;
  module: 'documents' | 'worksheets' | 'exams' | 'spreadsheets' | 'presentations' | 'lessons' | 'all';
  createdAt: string;
}

/* ---------- 1. DOCUMENT EDITOR ---------- */
export type PaperFormat = 'A4' | 'A3' | 'A5' | 'A6' | 'card' | 'custom';

export interface TimetableCellData {
  subject: string;
  room?: string;
  teacher?: string;
  color?: string;
}

export interface TimetablePeriod {
  id: string;
  label: string;
  timeRange: string;
}

export interface TimetableConfig {
  title: string;
  subtitle: string;
  classLabel: string;
  schoolYear: string;
  themeId: 'modern' | 'pastel' | 'colorful' | 'nordic' | 'botanical' | 'chalkboard';
  accentColor: string;
  bgColor: string;
  headerBgColor: string;
  headerTextColor: string;
  cardRadius: number;
  cellStyle: 'cards' | 'grid' | 'minimal';
  fontFamily: string;
  fontSizeScale: number;
  days: string[];
  periods: TimetablePeriod[];
  breakAfterPeriods: number[];
  breakLabel: string;
  showTimes: boolean;
  showRooms: boolean;
  showTeachers: boolean;
  footerNote: string;
  cells: Record<string, TimetableCellData>; // key: `${periodIdx}:${dayIdx}`
}

export interface FloatingDocItem {
  id: string;
  pageIndex: number;
  type: 'textbox' | 'shape' | 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  shapeKind?: 'rect' | 'circle' | 'line' | 'arrow' | 'triangle';
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  fontSize?: number;
  borderWidth?: number;
  borderRadius?: number;
  imageUrl?: string;
}

export interface DocumentPage {
  id: string;
  html: string;
}

export interface DocumentProject {
  id: string;
  folderId?: string;
  title: string;
  paperFormat: PaperFormat;
  orientation?: 'portrait' | 'landscape';
  customWidthMm: number;
  customHeightMm: number;
  marginsMm: { top: number; right: number; bottom: number; left: number };
  headerText: string;
  footerText: string;
  showPageNumbers: boolean;
  pageBgColor: string;
  borderStyle: 'none' | 'thin' | 'double' | 'rounded' | 'dashed' | 'corners';
  designPreset?: 'classic' | 'modern' | 'pastel' | 'formal' | 'minimal';
  accentColor?: string;
  headerStyle?: 'plain' | 'banner' | 'underline';
  pagePattern?: 'blank' | 'dots' | 'lined' | 'grid';
  defaultFont?: string;
  defaultFontSizePt?: number;
  lineHeight?: number;
  timetable?: TimetableConfig;
  pages: DocumentPage[];
  floatingItems: FloatingDocItem[];
  updatedAt: string;
}

/* ---------- 2. WORKSHEET DESIGNER ---------- */
export type WorksheetElementType =
  | 'title'
  | 'subtitle'
  | 'nameDate'
  | 'headerBanner'
  | 'taskBox'
  | 'infoBox'
  | 'text'
  | 'writingLines'
  | 'gridBox'
  | 'table'
  | 'image'
  | 'chart'
  | 'formula'
  | 'calcBox'
  | 'multipleChoice'
  | 'fillBlank'
  | 'matching'
  | 'trueFalse'
  | 'freeAnswer'
  | 'drawingArea'
  | 'checklist'
  | 'timeline'
  | 'vocabList'
  | 'ordering'
  | 'sentenceBuilder'
  | 'labeling'
  | 'wordProblem'
  | 'shape'
  | 'speechBubble'
  | 'clockFace'
  | 'coordinateSystem'
  | 'numberLine'
  | 'fractionBar'
  | 'trafficLight'
  | 'ratingScale'
  | 'wordSearch'
  | 'anagram'
  | 'mindmap'
  | 'vennDiagram'
  | 'proContra'
  | 'profileCard'
  | 'qrLinkBox'
  | 'divider'
  | 'pointsBox'
  | 'rubric';

export interface WorksheetLabelPoint {
  id: string;
  num: number;
  xPct: number;
  yPct: number;
  answer: string;
}

export interface WorksheetElement {
  id: string;
  type: WorksheetElementType;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  title?: string;
  content: string;
  taskNumber?: number;
  showTaskNumber?: boolean;
  points?: number;
  showPoints?: boolean;
  difficulty?: 'Leicht' | 'Mittel' | 'Anspruchsvoll';
  locked?: boolean;
  groupId?: string;
  lineCount?: number;
  lineSpacingPx?: number;
  gridSizePx?: number;
  bgColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'double' | 'none';
  borderRadius?: number;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline';
  lineHeight?: number;
  textAlign?: 'left' | 'center' | 'right';
  paddingPx?: number;
  opacity?: number;
  rotationDeg?: number;
  boxShadow?: boolean;
  imageFit?: 'contain' | 'cover';
  shapeKind?: 'rect' | 'rounded' | 'circle' | 'arrow' | 'callout' | 'line';
  bubbleTail?: 'left' | 'right';
  speakerName?: string;
  clockHour?: number;
  clockMinute?: number;
  clockEmpty?: boolean;
  coordMinX?: number;
  coordMaxX?: number;
  coordMinY?: number;
  coordMaxY?: number;
  numberLineMin?: number;
  numberLineMax?: number;
  numberLineStep?: number;
  numberLineHideValues?: boolean;
  fractionNum?: number;
  fractionDen?: number;
  fractionEmpty?: boolean;
  ratingMax?: number;
  ratingStyle?: 'stars' | 'smileys';
  wordSearchWords?: string[];
  wordSearchSize?: number;
  anagramWords?: string[];
  mindmapCenter?: string;
  mindmapBranches?: string[];
  vennLeftTitle?: string;
  vennRightTitle?: string;
  vennCenterTitle?: string;
  proItems?: string[];
  contraItems?: string[];
  profileFields?: { label: string; value: string }[];
  qrUrl?: string;
  options?: string[];
  correctIndex?: number;
  correctIndices?: number[];
  multiSelect?: boolean;
  matchingPairs?: { left: string; right: string }[];
  trueFalseItems?: { statement: string; isTrue: boolean }[];
  checklistItems?: string[];
  timelineSteps?: { label: string; detail: string }[];
  vocabPairs?: { term: string; translation: string }[];
  orderingItems?: string[];
  orderingDisplayOrder?: number[];
  sentenceWords?: string[];
  sentenceSolution?: string;
  labelingPoints?: WorksheetLabelPoint[];
  clozeWords?: string[];
  showWordBank?: boolean;
  shuffleWordBank?: boolean;
  showGapNumbers?: boolean;
  gapStyle?: 'line' | 'box';
  tableData?: string[][];
  chartData?: { label: string; value: number }[];
  imageUrl?: string;
  latex?: string;
  solutionText?: string;
}

export interface WorksheetProject {
  id: string;
  folderId?: string;
  title: string;
  subject: string;
  gradeLevel: string;
  pageCount: number;
  orientation?: 'portrait' | 'landscape';
  marginsMm?: { top: number; right: number; bottom: number; left: number };
  showPageNumbers?: boolean;
  grayscaleMode?: boolean;
  designStyle?: string;
  pagePattern?: 'blank' | 'grid5' | 'grid4' | 'lined' | 'dots' | 'millimeter';
  pageBorderStyle?: 'none' | 'thin' | 'double' | 'dashed' | 'corners';
  watermarkText?: string;
  duplexMode?: 'simplex' | 'duplex-long' | 'duplex-short';
  subjectTheme?: string;
  category?: string;
  tags?: string[];
  isFavorite?: boolean;
  learningObjectives?: string[];
  solutionHeaderNote?: string;
  showPointsGlobal?: boolean;
  showHeaderFooter?: boolean;
  headerText?: string;
  footerText?: string;
  pageBgColor?: string;
  snapToGrid?: boolean;
  elements: WorksheetElement[];
  updatedAt: string;
}

/* ---------- 3. EXAM STUDIO ---------- */
export type ExamType =
  | 'Klassenarbeit'
  | 'Kurztest'
  | 'Vokabeltest'
  | 'Lernzielkontrolle'
  | 'Multiple-Choice-Test';

export interface ExamTask {
  id: string;
  number: number;
  title: string;
  prompt: string;
  taskFormat:
    | 'offen'
    | 'multipleChoice'
    | 'lueckentext'
    | 'rechnen'
    | 'zuordnung'
    | 'wahrFalsch'
    | 'vokabeln'
    | 'zeichnung'
    | 'quellentext';
  points: number;
  showPoints?: boolean;
  difficulty: 'Leicht' | 'Mittel' | 'Anspruchsvoll';
  afbLevel?: 'AFB I' | 'AFB II' | 'AFB III';
  mcOptions?: string[];
  mcCorrectIndex?: number;
  mcMultiCorrect?: number[];
  clozeWords?: string[];
  showWordBank?: boolean;
  shuffleWordBank?: boolean;
  showGapNumbers?: boolean;
  matchingPairs?: { left: string; right: string }[];
  trueFalseItems?: { statement: string; isTrue: boolean }[];
  vocabPairs?: { term: string; translation: string }[];
  useGridLines?: boolean;
  gridHeightPx?: number;
  drawingHeightPx?: number;
  sourceAuthor?: string;
  sampleSolution: string;
  expectation: string;
  answerLines: number;
  pageBreakAfter?: boolean;
  latex?: string;
}

export interface GradeThreshold {
  gradeLabel: string;
  minPercent: number;
}

export interface ExamProject {
  id: string;
  folderId?: string;
  title: string;
  examType: ExamType;
  subject: string;
  gradeLevel: string;
  teacherName?: string;
  examDate?: string;
  durationMinutes: number;
  difficulty: 'Leicht' | 'Mittel' | 'Anspruchsvoll';
  showStudentHeader: boolean;
  showPageNumbers: boolean;
  showPointsOnTasks?: boolean;
  showDifficultyOnTasks?: boolean;
  showAfbOnTasks?: boolean;
  showGradeBox?: boolean;
  allowedTools?: string;
  fontSizePt?: number;
  lineSpacing?: 'compact' | 'normal' | 'wide';
  variantLabel?: '' | 'A' | 'B';
  introText: string;
  tasks: ExamTask[];
  gradingScale: GradeThreshold[];
  updatedAt: string;
}

/* ---------- 4. SPREADSHEET STUDIO ---------- */
export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right';
  bgColor?: string;
  textColor?: string;
  fontSize?: number;
  border?: 'none' | 'thin' | 'thick' | 'bottom';
  numberFormat?: 'general' | 'percent' | 'decimal2';
}

export interface SpreadsheetCell {
  raw: string;
  style?: CellStyle;
  colSpan?: number;
  rowSpan?: number;
  mergedInto?: string; // "r:c"
}

export interface SpreadsheetChartConfig {
  enabled: boolean;
  type: 'bar' | 'line';
  title: string;
  labelCol: number;
  valueCol: number;
  startRow: number;
  endRow: number;
}

export interface SpreadsheetDesignConfig {
  themeId?: 'standard' | 'pastel' | 'modern' | 'sage' | 'chalk';
  accentColor?: string;
  fontSizePt?: number;
  cellPadding?: 'compact' | 'normal' | 'airy';
  paperFormat?: PaperFormat;
  orientation?: 'portrait' | 'landscape';
  customWidthMm?: number;
  customHeightMm?: number;
  showPrintHeader?: boolean;
  subtitle?: string;
  roundedCells?: boolean;
}

export interface SpreadsheetSheet {
  id: string;
  name: string;
  rows: number;
  cols: number;
  colWidths: Record<number, number>;
  rowHeights: Record<number, number>;
  cells: Record<string, SpreadsheetCell>; // key "r:c"
  printArea?: string;
  chart?: SpreadsheetChartConfig;
  design?: SpreadsheetDesignConfig;
}

export interface SpreadsheetProject {
  id: string;
  folderId?: string;
  title: string;
  activeSheetId: string;
  sheets: SpreadsheetSheet[];
  updatedAt: string;
}

/* ---------- 5. PRESENTATION STUDIO ---------- */
export type PresentationAnimationEffect =
  | 'none'
  | 'fadeIn'
  | 'slideUp'
  | 'slideLeft'
  | 'slideRight'
  | 'zoomIn'
  | 'bounce'
  | 'flip';

export type PresentationTransitionType =
  | 'none'
  | 'fade'
  | 'slide'
  | 'zoom'
  | 'flip'
  | 'wipe';

export interface PresentationElement {
  id: string;
  type: 'text' | 'shape' | 'image' | 'table' | 'chart' | 'formula';
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  opacity?: number;
  rotationDeg?: number;
  boxShadow?: boolean;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  align?: 'left' | 'center' | 'right';
  shapeKind?: 'rect' | 'rounded' | 'circle' | 'arrow' | 'badge' | 'callout';
  animationEffect?: PresentationAnimationEffect;
  animationDelayMs?: number;
  animationDurationMs?: number;
  animationOrder?: number;
  tableData?: string[][];
  chartData?: { label: string; value: number }[];
  imageUrl?: string;
  latex?: string;
}

export interface PresentationSlide {
  id: string;
  title: string;
  background: string;
  bgGradient?: string;
  bgPattern?: 'none' | 'dots' | 'grid' | 'diagonal';
  themeId?: string;
  accentColor?: string;
  footerText?: string;
  showSlideNumber?: boolean;
  transition: PresentationTransitionType;
  transitionDurationMs?: number;
  animation: 'none' | 'stagger' | 'pop';
  notes: string;
  elements: PresentationElement[];
}

export interface PresentationProject {
  id: string;
  folderId?: string;
  title: string;
  themeId?: string;
  slides: PresentationSlide[];
  updatedAt: string;
}

/* ---------- 6. LESSON PLANNER ---------- */
export interface LessonPhase {
  id: string;
  durationMin: number;
  phaseName: string;
  activity: string;
  socialForm: 'Plenum' | 'Einzelarbeit' | 'Partnerarbeit' | 'Gruppenarbeit' | 'Stationen';
  materials: string;
}

export interface LessonPlan {
  id: string;
  folderId?: string;
  title: string;
  subject: string;
  gradeLevel: string;
  topic: string;
  unitTitle: string;
  scope: 'Stunde' | 'Woche' | 'Monat' | 'Jahr';
  date: string;
  durationMin: number;
  objectives: string[];
  phases: LessonPhase[];
  homework: string;
  curriculumRef: string;
  notes: string;
  updatedAt: string;
}

/* ---------- 7. CLASSES, STUDENTS, GRADES ---------- */
export interface StudentGroup {
  id: string;
  name: string;
  color: string;
  studentIds: string[];
}

export type SeatingDeskKind = 'single' | 'double' | 'group4' | 'teacher';

export interface SeatingDesk {
  id: string;
  kind: SeatingDeskKind;
  x: number; // px on 1000x620 room canvas
  y: number;
  width: number;
  height: number;
  rotationDeg?: number;
  label?: string;
  color?: string;
  seatIds: (string | null)[]; // studentId per seat slot (1 for single, 2 for double, 4 for group4, 0 for teacher)
  seatNotes?: (string | undefined)[];
}

export interface SeatingRoomItem {
  id: string;
  kind: 'board' | 'door' | 'window';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotationDeg?: number;
}

export interface SeatingPlanConfig {
  presetName?: string;
  desks: SeatingDesk[];
  roomItems: SeatingRoomItem[];
  colorMode: 'standard' | 'level' | 'print';
  showSeatNumbers: boolean;
  showLastNames: boolean;
  showLevelBadge: boolean;
  perspective: 'teacher' | 'student';
  snapToGrid: boolean;
  note?: string;
  updatedAt: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  subject: string;
  gradeLevel: string;
  room: string;
  seatCols: number;
  seatRows: number;
  seats: Record<string, string>; // "r:c" -> studentId
  seatingPlan?: SeatingPlanConfig;
  groups: StudentGroup[];
  attendance: Record<string, Record<string, 'anwesend' | 'fehlend' | 'verspätet' | 'entschuldigt'>>; // date -> studentId -> status
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classId: string;
  email: string;
  parentContact: string;
  learningLevel: 'Förderbedarf' | 'Basis' | 'Fortgeschritten' | 'Exzellent';
  progressNote: string;
  remarks: string;
}

export interface GradeEntry {
  id: string;
  studentId: string;
  classId: string;
  subject: string;
  title: string;
  category: 'Schriftlich' | 'Mündlich' | 'Prüfung' | 'Projekt';
  weight: number;
  score: number;
  maxScore: number;
  gradeValue: number; // e.g., 1.0 - 6.0 or 0-15
  date: string;
  comment: string;
}

/* ---------- 8. CALENDAR & TASKS ---------- */
export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  type: 'Unterricht' | 'Klassenarbeit' | 'Termin' | 'Erinnerung';
  classId?: string;
  reminderMinutes: number;
  notes: string;
}

export interface TaskChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TeacherTask {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
  priority: 'hoch' | 'mittel' | 'niedrig';
  recurrence: 'keine' | 'täglich' | 'wöchentlich' | 'monatlich';
  classId?: string;
  checklist: TaskChecklistItem[];
}

/* ---------- 9. MEDIA LIBRARY ---------- */
export interface MediaItem {
  id: string;
  name: string;
  category: 'Bild' | 'Grafik' | 'Diagramm';
  dataUrl: string;
  width: number;
  height: number;
  createdAt: string;
}

/* ---------- 10. PDF STUDIO ---------- */
export interface PdfPageItem {
  id: string;
  sourceFileId: string; // references originalPdfFiles key
  sourcePageIndex: number; // 0-based, -1 for blank page
  rotation: 0 | 90 | 180 | 270;
  customBg?: string;
}

export interface PdfAnnotation {
  id: string;
  pageId: string;
  type: 'text' | 'highlight' | 'underline' | 'comment' | 'draw' | 'image' | 'formField';
  x: number; // normalized 0..100%
  y: number; // normalized 0..100%
  width: number; // normalized 0..100%
  height: number; // normalized 0..100%
  content: string;
  color: string;
  fontSize?: number;
  points?: { x: number; y: number }[];
  imageDataUrl?: string;
}

export interface PdfProject {
  id: string;
  title: string;
  originalFiles: Record<string, { name: string; base64: string }>;
  pages: PdfPageItem[];
  annotations: PdfAnnotation[];
  ocrTextByPageId: Record<string, string>;
  updatedAt: string;
}

/* ---------- 11. ZEUGNISSE (REPORT CARDS / CERTIFICATES) ---------- */
export type CertificateType =
  | 'Halbjahreszeugnis'
  | 'Jahreszeugnis'
  | 'Zwischenbericht'
  | 'Abgangszeugnis'
  | 'Abschlusszeugnis'
  | 'Förder- & Entwicklungsbericht';

export type CertificateTemplateStyle = 'classic' | 'modern' | 'primary' | 'formal';

export interface CertificateSubjectGrade {
  id: string;
  subject: string;
  grade: string;
  remark?: string;
}

export interface CertificateBehaviorItem {
  id: string;
  label: string;
  value: string;
}

export interface CertificateProject {
  id: string;
  studentId?: string;
  classId?: string;
  certificateType: CertificateType;
  templateStyle: CertificateTemplateStyle;
  accentColor: string;
  federalState: string;
  schoolName: string;
  schoolSubtitle: string;
  schoolLogoUrl?: string;
  schoolYear: string;
  semester: string;
  studentName: string;
  birthDate: string;
  birthPlace: string;
  className: string;
  gradeSystem: '1-6' | '0-15' | 'wort';
  showAverage: boolean;
  showGradeScale: boolean;
  showStampArea: boolean;
  showBehavior: boolean;
  showAttendance: boolean;
  showPromotion: boolean;
  showParentSignature: boolean;
  subjects: CertificateSubjectGrade[];
  behaviorItems: CertificateBehaviorItem[];
  daysAbsent: string;
  daysUnexcused: string;
  hoursAbsent: string;
  hoursUnexcused: string;
  lateCount: string;
  remarks: string;
  promotionNote: string;
  issuePlace: string;
  issueDate: string;
  principalLabel: string;
  principalName: string;
  teacherLabel: string;
  teacherName: string;
  updatedAt: string;
}

/* ---------- FULL WORKSPACE STATE ---------- */
export interface TeacherWorkspace {
  settings: TeacherSettings;
  folders: StudioFolder[];
  documents: DocumentProject[];
  worksheets: WorksheetProject[];
  exams: ExamProject[];
  spreadsheets: SpreadsheetProject[];
  presentations: PresentationProject[];
  lessons: LessonPlan[];
  classes: SchoolClass[];
  students: Student[];
  grades: GradeEntry[];
  events: CalendarEvent[];
  tasks: TeacherTask[];
  media: MediaItem[];
  pdfs: PdfProject[];
  certificates?: CertificateProject[];
  customWorksheetTemplates?: WorksheetProject[];
}

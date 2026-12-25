export type BoardTool =
  | 'pen'
  | 'marker'
  | 'highlighter'
  | 'eraser'
  | 'laser'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'text';

export type BoardPaperStyle =
  | 'blank'
  | 'lined'
  | 'grid'
  | 'dots'
  | 'chalkGreen'
  | 'darkSlate';

export type BoardSourceKind =
  | 'paper'
  | 'worksheet'
  | 'document'
  | 'exam'
  | 'bookChapter'
  | 'workbookPage'
  | 'workbookCover'
  | 'image';

export interface InkPoint {
  x: number; // normalized 0..1000
  y: number; // normalized 0..1414 (or 0..1000 for landscape; we use virtual canvas coords)
  p: number; // pressure 0.1..1
}

export interface BoardStroke {
  id: string;
  tool: 'pen' | 'marker' | 'highlighter' | 'line' | 'arrow' | 'rect' | 'circle';
  color: string;
  size: number; // in virtual units (px at 1000 width)
  opacity: number;
  points: InkPoint[];
}

export interface BoardTextNote {
  id: string;
  x: number; // virtual coords
  y: number;
  text: string;
  color: string;
  fontSize: number;
}

export interface BoardPage {
  id: string;
  title: string;
  paper: BoardPaperStyle;
  orientation: 'landscape' | 'portrait';
  sourceKind: BoardSourceKind;
  /** Identifier referencing workspace item or book/workbook chapter */
  sourceRef?: {
    itemId: string;
    subId?: string;
    extraIndex?: number;
    label?: string;
  };
  /** Snapshot background image dataUrl when sourceKind === 'image' */
  imageDataUrl?: string;
  strokes: BoardStroke[];
  textNotes: BoardTextNote[];
  updatedAt: number;
}

export interface LaserPoint {
  x: number;
  y: number;
  t: number;
}

export interface BoardSyncMessage {
  type: 'BOARD_STATE';
  page: BoardPage;
  laser?: LaserPoint[];
  updatedAt: number;
}

export const BOARD_CHANNEL_NAME = 'eduprint_live_board_v1';
export const BOARD_STORAGE_KEY = 'eduprint_live_board_pages_v1';
export const BOARD_PRESENTER_SNAPSHOT_KEY = 'eduprint_live_board_presenter_v1';

export function getBoardVirtualSize(orientation: 'landscape' | 'portrait'): { w: number; h: number } {
  return orientation === 'landscape' ? { w: 1280, h: 720 } : { w: 960, h: 1358 };
}

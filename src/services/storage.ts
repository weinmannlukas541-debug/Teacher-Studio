import { TeacherWorkspace } from '../types/studio';

const DB_NAME = 'teacher-studio-db';
const DB_VERSION = 2;
const STORE_NAME = 'workspace';
const WORKSPACE_KEY = 'main_empty_v2';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function createInitialWorkspace(): TeacherWorkspace {
  return {
    settings: {
      teacherName: 'Lehrkraft',
      schoolName: 'Meine Schule',
      defaultSubject: 'Mathematik',
      theme: 'light',
      accentColor: '#0071e3',
      gradingSystem: '1-6',
    },
    folders: [],
    documents: [],
    worksheets: [],
    exams: [],
    spreadsheets: [],
    presentations: [],
    lessons: [],
    classes: [],
    students: [],
    grades: [],
    events: [],
    tasks: [],
    media: [],
    pdfs: [],
    certificates: [],
  };
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadWorkspace(): Promise<TeacherWorkspace> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(WORKSPACE_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(req.result as TeacherWorkspace);
        } else {
          resolve(createInitialWorkspace());
        }
      };
      req.onerror = () => resolve(createInitialWorkspace());
    });
  } catch {
    const raw = localStorage.getItem('teacher-studio-fallback-v2');
    if (raw) {
      try {
        return JSON.parse(raw) as TeacherWorkspace;
      } catch {
        return createInitialWorkspace();
      }
    }
    return createInitialWorkspace();
  }
}

export async function saveWorkspace(data: TeacherWorkspace): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, WORKSPACE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    localStorage.setItem('teacher-studio-fallback-v2', JSON.stringify(data));
  }
}

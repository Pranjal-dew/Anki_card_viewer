import { openDB } from 'idb';
import { BUILTIN_NOTE_TYPES, INITIAL_NOTES } from '../data/builtin-templates.js';

const DB_NAME = 'anki_studio_db_v2';
const DB_VERSION = 2;

let dbPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('noteTypes')) {
          db.createObjectStore('noteTypes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('notes')) {
          const noteStore = db.createObjectStore('notes', { keyPath: 'id' });
          noteStore.createIndex('noteTypeId', 'noteTypeId', { unique: false });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('trash')) {
          db.createObjectStore('trash', { keyPath: 'id' });
        }
      }
    });
  }
  return dbPromise;
}

export async function initStorage() {
  const db = await getDB();
  const isInitialized = await getSetting('isInitialized', false);

  if (!isInitialized) {
    const tx = db.transaction(['noteTypes', 'notes', 'settings'], 'readwrite');
    
    const ntCount = await tx.objectStore('noteTypes').count();
    if (ntCount === 0) {
      for (const nt of BUILTIN_NOTE_TYPES) {
        await tx.objectStore('noteTypes').put(nt);
      }
    }

    const noteCount = await tx.objectStore('notes').count();
    if (noteCount === 0) {
      for (const note of INITIAL_NOTES) {
        await tx.objectStore('notes').put(note);
      }
    }

    await tx.objectStore('settings').put({ key: 'isInitialized', value: true });
    await tx.done;
  }
}

export async function clearAllData() {
  const db = await getDB();
  const currentAppTheme = await getSetting('appTheme', 'dark');
  const currentEditorTheme = await getSetting('editorTheme', 'dark');

  const tx = db.transaction(['noteTypes', 'notes', 'settings', 'trash'], 'readwrite');
  await tx.objectStore('noteTypes').clear();
  await tx.objectStore('notes').clear();
  await tx.objectStore('settings').clear();
  await tx.objectStore('trash').clear();
  await tx.done;

  await setSetting('appTheme', currentAppTheme);
  await setSetting('editorTheme', currentEditorTheme);
  await setSetting('isInitialized', false);

  await initStorage();
}

// TRASH API
export async function moveToTrash(type, item, meta = {}) {
  const db = await getDB();
  const trashEntry = {
    id: `trash-${type}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    type,
    item,
    meta,
    deletedAt: Date.now()
  };
  await db.put('trash', trashEntry);
  return trashEntry;
}

export async function getAllTrash() {
  const db = await getDB();
  const items = await db.getAll('trash');
  return items.sort((a, b) => b.deletedAt - a.deletedAt);
}

export async function deleteTrashItem(trashId) {
  const db = await getDB();
  await db.delete('trash', trashId);
}

export async function clearTrash() {
  const db = await getDB();
  await db.clear('trash');
}

// NOTE TYPES API
export async function getAllNoteTypes() {
  const db = await getDB();
  return db.getAll('noteTypes');
}

export async function getNoteType(id) {
  const db = await getDB();
  return db.get('noteTypes', id);
}

export async function saveNoteType(noteType) {
  const db = await getDB();
  await db.put('noteTypes', noteType);
  return noteType;
}

export async function deleteNoteType(id) {
  const db = await getDB();
  await db.delete('noteTypes', id);
}

// NOTES API
export async function getAllNotes() {
  const db = await getDB();
  return db.getAll('notes');
}

export async function getNotesByNoteType(noteTypeId) {
  const db = await getDB();
  return db.getAllFromIndex('notes', 'noteTypeId', noteTypeId);
}

export async function saveNote(note) {
  const db = await getDB();
  await db.put('notes', note);
  return note;
}

export async function saveNotesBatch(notesArray) {
  const db = await getDB();
  const tx = db.transaction('notes', 'readwrite');
  for (const note of notesArray) {
    await tx.store.put(note);
  }
  await tx.done;
}

export async function deleteNote(id) {
  const db = await getDB();
  await db.delete('notes', id);
}

// SETTINGS API
export async function getSetting(key, defaultValue = null) {
  const db = await getDB();
  const res = await db.get('settings', key);
  return res ? res.value : defaultValue;
}

export async function setSetting(key, value) {
  const db = await getDB();
  await db.put('settings', { key, value });
}

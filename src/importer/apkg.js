import JSZip from 'jszip';
import initSqlJs from 'sql.js';

let sqlJsPromise = null;

async function getSqlJs() {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/${file}`
    });
  }
  return sqlJsPromise;
}

export async function parseApkgFile(file) {
  const zip = await JSZip.loadAsync(file);

  let dbFile = zip.file('collection.anki21') || zip.file('collection.anki2');
  if (!dbFile) {
    throw new Error('Invalid .apkg file: collection database not found.');
  }

  const dbBuffer = await dbFile.async('uint8array');
  const SQL = await getSqlJs();
  const db = new SQL.Database(dbBuffer);

  // 1. Fetch note models (Note Types) from 'col' table
  const colStmt = db.prepare('SELECT models FROM col');
  if (!colStmt.step()) {
    db.close();
    throw new Error('Invalid Anki collection: col table empty.');
  }
  
  const colRow = colStmt.getAsObject();
  colStmt.free();

  const models = JSON.parse(colRow.models || '{}');
  
  const importedNoteTypes = [];
  const modelMap = {};

  for (const [mid, m] of Object.entries(models)) {
    const fieldNames = (m.flds || []).sort((a, b) => a.ord - b.ord).map(f => f.name);
    modelMap[mid] = {
      noteTypeId: `apkg-nt-${mid}`,
      fieldNames
    };

    const cardTemplates = (m.tmpls || []).map((t, idx) => ({
      id: `apkg-card-${mid}-${t.ord || idx}`,
      name: t.name || `Card ${idx + 1}`,
      frontHtml: t.qfmt || '',
      backHtml: t.afmt || ''
    }));

    importedNoteTypes.push({
      id: `apkg-nt-${mid}`,
      name: m.name || 'Imported Note Type',
      isBuiltin: false,
      fields: fieldNames,
      css: m.css || '',
      cardTemplates
    });
  }

  // 2. Fetch notes from 'notes' table
  const notesStmt = db.prepare('SELECT id, mid, flds, tags FROM notes');
  const importedNotes = [];

  while (notesStmt.step()) {
    const row = notesStmt.getAsObject();
    const modelInfo = modelMap[row.mid];
    if (!modelInfo) continue;

    const fieldNames = modelInfo.fieldNames;
    const fieldValues = (row.flds || '').split('\x1f');

    const fields = {};
    fieldNames.forEach((fname, idx) => {
      fields[fname] = fieldValues[idx] || '';
    });

    importedNotes.push({
      id: `apkg-note-${row.id}`,
      noteTypeId: modelInfo.noteTypeId,
      fields,
      tags: row.tags ? row.tags.trim().split(/\s+/).filter(Boolean) : [],
      source: 'apkg'
    });
  }
  notesStmt.free();
  db.close();

  return {
    noteTypes: importedNoteTypes,
    notes: importedNotes
  };
}

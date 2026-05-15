import { supabase } from './supabase';

/* ── AUTH ─────────────────────────────────────────────────── */

export async function signIn(username, password) {
  try {
    const email = username.includes('@')
      ? username.trim()
      : `${username.trim()}@sjccare.internal`;

    await supabase.auth.signOut();

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) return { user: null, error: error.message };
    if (!data?.user) return { user: null, error: 'No user returned.' };

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, role')
      .eq('id', data.user.id)
      .single();

    const role = profile?.role ?? 'Admin';
    const name = profile?.name ?? username;

    return {
      user: { id: data.user.id, email, username, name, role },
      error: null,
    };
  } catch (err) {
    return { user: null, error: err.message };
  }
}

export async function signOut() {
  try {
    await supabase.auth.signOut();
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
}

/* ── CONVERTER ────────────────────────────────────────────── */

function dbToApp(row) {
  return {
    id:                 row.id,
    firstName:          row.first_name,
    lastName:           row.last_name,
    middleInitial:      row.middle_initial,
    studentName:        [row.last_name, row.first_name, row.middle_initial]
                          .filter(Boolean).join(', '),
    gender:             row.gender,
    studentId:          row.student_id,
    gradeLevel:         row.grade_level,
    section:            row.section,
    referralType:       row.referral_type,
    counselor:          row.counselor,
    concernType:        row.concern_type,
    concernDescription: row.concern_description,
    concern:            row.concern_description || row.concern,
    notes:              row.notes,
    date:               row.date,
    status:             row.status,
    createdAt:          row.created_at,
    // ✅ NEW: update history from JSONB column
    updateHistory:      Array.isArray(row.update_history) ? row.update_history : [],
  };
}

/* ── HELPERS ──────────────────────────────────────────────── */

function buildStudentName(firstName, lastName, middleInitial) {
  return [lastName, firstName, middleInitial].filter(Boolean).join(', ');
}

/**
 * Compares old and new values for a set of tracked fields
 * and returns a list of human-readable change descriptions.
 */
const TRACKED_FIELDS = [
  { key: 'notes',              label: 'Notes'               },
  { key: 'status',             label: 'Status'              },
  { key: 'concernType',        label: 'Concern Type'        },
  { key: 'concernDescription', label: 'Concern Description' },
  { key: 'counselor',          label: 'Counselor'           },
  { key: 'referralType',       label: 'Referral Type'       },
  { key: 'date',               label: 'Session Date'        },
  { key: 'gradeLevel',         label: 'Grade Level'         },
  { key: 'section',            label: 'Section'             },
];

function diffChanges(oldRecord, newData) {
  const changes = [];
  for (const { key, label } of TRACKED_FIELDS) {
    const oldVal = (oldRecord?.[key] ?? '').toString().trim();
    const newVal = (newData?.[key]  ?? '').toString().trim();
    if (oldVal !== newVal) {
      changes.push({ field: label, from: oldVal || '—', to: newVal || '—' });
    }
  }
  return changes;
}

/* ── RECORDS ──────────────────────────────────────────────── */

export async function fetchRecords() {
  const { data, error } = await supabase
    .from('records')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) console.error('FETCH ERROR:', error);

  return {
    data: data ? data.map(dbToApp) : [],
    error,
  };
}

export async function insertRecord(record) {
  const payload = {
    student_name:         buildStudentName(record.firstName, record.lastName, record.middleInitial),
    first_name:           record.firstName,
    last_name:            record.lastName,
    middle_initial:       record.middleInitial,
    student_id:           record.studentId || '',
    gender:               record.gender,
    grade_level:          record.gradeLevel,
    section:              record.section,
    referral_type:        record.referralType,
    counselor:            record.counselor,
    concern_type:         record.concernType,
    concern_description:  record.concernDescription,
    notes:                record.notes || '',
    date:                 record.date,
    status:               record.status,
    update_history:       [],
  };

  const { data, error } = await supabase
    .from('records')
    .insert([payload])
    .select()
    .single();

  if (error) console.error('INSERT ERROR:', error);

  return {
    data: data ? dbToApp(data) : null,
    error,
  };
}

export async function patchRecord(id, updates, oldRecord = null) {
  // ── 1. Fetch current row to diff against & get existing history ──
  const { data: current, error: fetchErr } = await supabase
    .from('records')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchErr) {
    console.error('PATCH FETCH ERROR:', fetchErr);
    return { data: null, error: fetchErr };
  }

  const currentApp      = dbToApp(current);
  const existingHistory = Array.isArray(current.update_history)
    ? current.update_history
    : [];

  // ── 2. Build the diff entry ──
  const changes = diffChanges(currentApp, updates);
  const newEntry = {
    editedAt: new Date().toISOString(),
    notes:    updates.notes    || '',
    status:   updates.status   || '',
    changes,                         // array of { field, from, to }
  };

  const updatedHistory = [...existingHistory, newEntry];

  // ── 3. Patch the row including the new history ──
  const payload = {
    student_name:         buildStudentName(updates.firstName, updates.lastName, updates.middleInitial),
    first_name:           updates.firstName,
    last_name:            updates.lastName,
    middle_initial:       updates.middleInitial,
    student_id:           updates.studentId || '',
    gender:               updates.gender,
    grade_level:          updates.gradeLevel,
    section:              updates.section,
    referral_type:        updates.referralType,
    counselor:            updates.counselor,
    concern_type:         updates.concernType,
    concern_description:  updates.concernDescription,
    notes:                updates.notes,
    date:                 updates.date,
    status:               updates.status,
    update_history:       updatedHistory,
  };

  const { data, error } = await supabase
    .from('records')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) console.error('UPDATE ERROR:', error);

  return {
    data: data ? dbToApp(data) : null,
    error,
  };
}

export async function removeRecord(id) {
  const { error } = await supabase
    .from('records')
    .delete()
    .eq('id', id);

  if (error) console.error('DELETE ERROR:', error);

  return { error };
}
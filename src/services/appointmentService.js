import { supabase } from './supabase';

function dbToApp(row) {
  return {
    id:            row.id,
    studentName:   row.student_name,
    studentEmail:  row.student_email ?? '',
    gradeLevel:    row.grade_level ?? '',
    section:       row.section ?? '',
    counselorId:   row.counselor_id,
    counselorName: row.counselor_name,
    date:          row.date,
    time:          row.time,
    purpose:       row.purpose,
    status:        row.status,
    createdAt:     row.created_at,
    updatedAt:     row.updated_at,
  };
}

export async function fetchAppointments() {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('date', { ascending: true });
  return { data: data ? data.map(dbToApp) : [], error };
}

export async function insertAppointment(appt) {
  const payload = {
    student_name:   appt.studentName,
    student_email:  appt.studentEmail ?? '',
    grade_level:    appt.gradeLevel ?? '',
    section:        appt.section ?? '',
    counselor_id:   appt.counselorId,
    counselor_name: appt.counselorName,
    date:           appt.date,
    time:           appt.time,
    purpose:        appt.purpose,
    status:         appt.status || 'Pending',
  };
  const { data, error } = await supabase
    .from('appointments')
    .insert([payload])
    .select()
    .single();
  return { data: data ? dbToApp(data) : null, error };
}

export async function patchAppointment(id, updates) {
  const payload = {
    student_name:   updates.studentName,
    student_email:  updates.studentEmail ?? '',
    grade_level:    updates.gradeLevel ?? '',
    section:        updates.section ?? '',
    counselor_id:   updates.counselorId,
    counselor_name: updates.counselorName,
    date:           updates.date,
    time:           updates.time,
    purpose:        updates.purpose,
    status:         updates.status,
    updated_at:     new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from('appointments')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  return { data: data ? dbToApp(data) : null, error };
}

export async function removeAppointment(id) {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  return { error };
}

// ── COUNSELORS ──────────────────────────────────────────────

function counselorDbToApp(row) {
  return {
    id:             row.id,
    name:           row.name,
    email:          row.email,
    phone:          row.phone,
    specialization: row.specialization,
    createdAt:      row.created_at,
  };
}

export async function fetchCounselors() {
  const { data, error } = await supabase
    .from('counselors')
    .select('*')
    .order('name', { ascending: true });
  return { data: data ? data.map(counselorDbToApp) : [], error };
}

export async function insertCounselor(c) {
  const { data, error } = await supabase
    .from('counselors')
    .insert([{ name: c.name, email: c.email, phone: c.phone || '', specialization: c.specialization || '' }])
    .select()
    .single();
  return { data: data ? counselorDbToApp(data) : null, error };
}

export async function patchCounselor(id, updates) {
  const { data, error } = await supabase
    .from('counselors')
    .update({ name: updates.name, email: updates.email, phone: updates.phone, specialization: updates.specialization })
    .eq('id', id)
    .select()
    .single();
  return { data: data ? counselorDbToApp(data) : null, error };
}

export async function removeCounselor(id) {
  const { error } = await supabase.from('counselors').delete().eq('id', id);
  return { error };
}

// ── EMAIL NOTIFICATIONS ─────────────────────────────────────

export async function sendAppointmentEmail({
  counselorEmail, counselorName,
  studentName, studentEmail,
  date, time, purpose, status,
}) {
  try {
    const { data, error } = await supabase.functions.invoke('send-appointment-email', {
      body: {
        counselorEmail, counselorName,
        studentName,    studentEmail,
        date, time, purpose, status,
      },
    });
    if (error) console.error('Email error:', error);
    return { data, error };
  } catch (err) {
    console.error('Email exception:', err);
    return { error: err };
  }
}
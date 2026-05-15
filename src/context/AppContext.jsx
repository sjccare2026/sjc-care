import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchRecords, insertRecord, patchRecord, removeRecord, signIn, signOut,
} from '../services/recordsService';
import {
  fetchAppointments, insertAppointment, patchAppointment, removeAppointment,
} from '../services/appointmentService';

const AppContext = createContext(null);

function getStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; }
  catch { return fallback; }
}

function readKey(userId) {
  return `sdccgis_notif_read_${userId}`;
}

export function AppProvider({ children }) {
  const [user,          setUser]          = useState(() => getStored('sdccgis_user', null));
  const [records,       setRecords]       = useState([]);
  const [appointments,  setAppointments]  = useState([]);
  const [loading,       setLoading]       = useState(false);
  const [dbError,       setDbError]       = useState(null);
  const [darkMode,      setDarkMode]      = useState(() => getStored('sdccgis_dark', false));
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('sdccgis_dark', JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDark = useCallback(() => setDarkMode(d => !d), []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    // Fetch records
    fetchRecords()
      .then(({ data, error }) => {
        if (error) setDbError(error.message ?? String(error));
        else { setRecords(data); setDbError(null); }
      })
      .finally(() => setLoading(false));

    // Fetch appointments — store in state AND build notifications
    const readIds = getStored(readKey(user.id ?? user.username), []);

    fetchAppointments().then(({ data }) => {
      if (!data) return;

      // Store all appointments in state
      setAppointments(data);

      const today  = new Date().toISOString().split('T')[0];
      const notifs = [];

      data.forEach(a => {
        if (a.status === 'Pending') {
          const id = `pending-${a.id}`;
          notifs.push({
            id,
            type:    'pending',
            message: `Pending appointment: ${a.studentName} on ${a.date}`,
            date:    a.date,
            read:    readIds.includes(id),
          });
        }
        if (a.date === today && a.status !== 'Cancelled' && a.status !== 'Done') {
          const id = `today-${a.id}`;
          notifs.push({
            id,
            type:    'today',
            message: `Today's appointment: ${a.studentName} at ${a.time}`,
            date:    a.date,
            read:    readIds.includes(id),
          });
        }
      });

      setNotifications(notifs);
    });
  }, [user]);

  // Persist read state
  useEffect(() => {
    if (!user || notifications.length === 0) return;
    const readIds = notifications.filter(n => n.read).map(n => n.id);
    localStorage.setItem(readKey(user.id ?? user.username), JSON.stringify(readIds));
  }, [notifications, user]);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const login = useCallback(async (username, password) => {
    const { user: u, error } = await signIn(username, password);
    if (error || !u) return false;
    localStorage.setItem('sdccgis_user', JSON.stringify(u));
    setUser(u);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    localStorage.removeItem('sdccgis_user');
    setUser(null);
    setRecords([]);
    setAppointments([]);
    setNotifications([]);
  }, []);

  // ── RECORDS ──────────────────────────────────────────────
  const addRecord = useCallback(async (data) => {
    const { data: saved, error } = await insertRecord(data);
    if (error) { setDbError(error.message ?? String(error)); return null; }
    setRecords(prev => [saved, ...prev]);
    return saved;
  }, []);

  const updateRecord = useCallback(async (id, updates) => {
    const { data: updated, error } = await patchRecord(id, updates);
    if (error) { setDbError(error.message ?? String(error)); return null; }
    setRecords(prev => prev.map(r => r.id === id ? updated : r));
    return updated;
  }, []);

  const deleteRecord = useCallback(async (id) => {
    const { error } = await removeRecord(id);
    if (error) { setDbError(error.message ?? String(error)); return; }
    setRecords(prev => prev.filter(r => r.id !== id));
  }, []);

  // ── APPOINTMENTS ──────────────────────────────────────────
  const addAppointment = useCallback(async (data) => {
    const { data: saved, error } = await insertAppointment(data);
    if (error) { setDbError(error.message ?? String(error)); return null; }
    setAppointments(prev => [...prev, saved]);
    return saved;
  }, []);

  const updateAppointment = useCallback(async (id, updates) => {
    const { data: updated, error } = await patchAppointment(id, updates);
    if (error) { setDbError(error.message ?? String(error)); return null; }
    setAppointments(prev => prev.map(a => a.id === id ? updated : a));
    return updated;
  }, []);

  const deleteAppointment = useCallback(async (id) => {
    const { error } = await removeAppointment(id);
    if (error) { setDbError(error.message ?? String(error)); return; }
    setAppointments(prev => prev.filter(a => a.id !== id));
  }, []);

  return (
    <AppContext.Provider value={{
      user, login, logout,
      records, loading, dbError,
      addRecord, updateRecord, deleteRecord,
      appointments,
      addAppointment, updateAppointment, deleteAppointment,
      darkMode, toggleDark,
      notifications, markAllRead, markRead,
      unreadCount: notifications.filter(n => !n.read).length,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() { return useContext(AppContext); }
import { useState, useCallback, useRef } from 'react';

export function useToast() {
  const [toast, setToast] = useState({ msg: '', type: 'success', visible: false });
  const timerRef = useRef(null);

  const showToast = useCallback((msg, type = 'success', duration = 3000) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ msg, type, visible: true });
    timerRef.current = setTimeout(() => setToast(t => ({ ...t, visible: false })), duration);
  }, []);

  return { toast, showToast };
}

export function Toast({ toast }) {
  return (
    <div className={`toast${toast.type === 'error' ? ' error' : ''}${toast.visible ? ' show' : ''}`}>
      {toast.msg}
    </div>
  );
}
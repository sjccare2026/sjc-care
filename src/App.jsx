import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import CounselorDashboard from './pages/CounselorDashboard.jsx';
import Records from './pages/Records.jsx';
import Reports from './pages/Reports.jsx';
import Appointments from './pages/Appointments.jsx';
import Counselors from './pages/Counselors.jsx';
import './App.css';

function Protected({ children, allowedRoles }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useApp();

  return (
    <Routes>
      <Route path="/"
        element={
          user
            ? <Navigate to={user.role === 'Admin' ? '/admin' : '/counselor'} replace />
            : <Login />
        }
      />

      <Route path="/admin"
        element={<Protected allowedRoles={['Admin']}><AdminDashboard /></Protected>}
      />

      <Route path="/counselor"
        element={<Protected allowedRoles={['Counselor']}><CounselorDashboard /></Protected>}
      />

      <Route path="/records"
        element={<Protected allowedRoles={['Admin', 'Counselor']}><Records /></Protected>}
      />

      <Route path="/reports"
        element={<Protected allowedRoles={['Admin']}><Reports /></Protected>}
      />

      <Route path="/appointments"
        element={<Protected allowedRoles={['Admin', 'Counselor']}><Appointments /></Protected>}
      />

      <Route path="/counselors"
        element={<Protected allowedRoles={['Admin']}><Counselors /></Protected>}
      />

      {/* MUST be last */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
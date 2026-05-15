import { useApp } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";

export default function MainLayout({ children }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div style={styles.container}>

      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>SJC Care</h2>

        <nav style={styles.nav}>
          <Link to="/admin">Dashboard</Link>
          <Link to="/records">Records</Link>
          <Link to="/reports">Reports</Link>
        </nav>

        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main style={styles.main}>
        <header style={styles.topbar}>
          <span>Logged in as:</span>
          <strong>{user?.email}</strong>
        </header>

        <div style={styles.content}>
          {children}
        </div>
      </main>

    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    fontFamily: "sans-serif",
  },

  sidebar: {
    width: "220px",
    background: "#1f2937",
    color: "white",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },

  logo: {
    marginBottom: "30px",
  },

  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  logout: {
    marginTop: "auto",
    background: "#ef4444",
    border: "none",
    color: "white",
    padding: "10px",
    cursor: "pointer",
  },

  main: {
    flex: 1,
    background: "#f3f4f6",
    display: "flex",
    flexDirection: "column",
  },

  topbar: {
    padding: "15px",
    background: "white",
    borderBottom: "1px solid #ddd",
    display: "flex",
    justifyContent: "space-between",
  },

  content: {
    padding: "20px",
    overflowY: "auto",
  },
};
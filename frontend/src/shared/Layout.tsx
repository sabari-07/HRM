import { Outlet, Link, useParams } from "react-router-dom";
import { Home, CheckSquare, Briefcase, Users, Globe } from "lucide-react";

export const Layout = () => {
  const { orgSlug } = useParams();

  return (
    <div className="app-shell" style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: 240,
          backgroundColor: "#0f172a",
          color: "white",
          padding: "1rem",
        }}
      >
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1.5rem" }}>
          EasyHire
        </h1>
        <nav style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <Link 
            to={`/app/${orgSlug}/dashboard`} 
            style={{ 
              color: "white", 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              textDecoration: "none"
            }}
          >
            <Home size={18} />
            <span>Dashboard</span>
          </Link>
          <Link 
            to={`/app/${orgSlug}/tasks`} 
            style={{ 
              color: "white", 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              textDecoration: "none"
            }}
          >
            <CheckSquare size={18} />
            <span>Tasks</span>
          </Link>
          <Link 
            to={`/app/${orgSlug}/jobs`} 
            style={{ 
              color: "white", 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              textDecoration: "none"
            }}
          >
            <Briefcase size={18} />
            <span>Jobs</span>
          </Link>
          <Link 
            to={`/app/${orgSlug}/candidates`} 
            style={{ 
              color: "white", 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              textDecoration: "none"
            }}
          >
            <Users size={18} />
            <span>Candidates</span>
          </Link>
          <Link 
            to="/career" 
            style={{ 
              color: "white", 
              display: "flex", 
              alignItems: "center", 
              gap: "0.75rem",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              textDecoration: "none"
            }}
          >
            <Globe size={18} />
            <span>Career Page</span>
          </Link>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: "1.5rem", backgroundColor: "#f1f5f9" }}>
        <Outlet />
      </main>
    </div>
  );
};


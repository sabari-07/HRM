import { FormEvent, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { login } from "./authApi";
import { fetchMyOrganizationsAndRedirect } from "./orgRouting";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const tokens = await login({ email, password });
      localStorage.setItem("access_token", tokens.access_token);
      localStorage.setItem("refresh_token", tokens.refresh_token);
      await fetchMyOrganizationsAndRedirect(navigate);
    } catch (err) {
      setError("Unable to sign in. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: 420, 
      margin: "4rem auto",
      padding: "2rem",
      backgroundColor: "white",
      borderRadius: "0.75rem",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
    }}>
      <h2 style={{ 
        fontSize: "1.875rem", 
        fontWeight: 700, 
        marginBottom: "0.5rem",
        textAlign: "center"
      }}>
        Sign In
      </h2>
      <p style={{ 
        textAlign: "center", 
        color: "#64748b", 
        marginBottom: "2rem",
        fontSize: "0.875rem"
      }}>
        Welcome back to Complex.io
      </p>
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "#0f172a"
          }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="your.email@example.com"
            style={{ 
              width: "100%", 
              padding: "0.75rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem"
            }}
          />
        </div>
        
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "#0f172a"
          }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
            style={{ 
              width: "100%", 
              padding: "0.75rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem"
            }}
          />
        </div>

        <div style={{ textAlign: "right" }}>
          <Link 
            to="/forgot-password"
            style={{ 
              fontSize: "0.875rem",
              color: "#3b82f6",
              textDecoration: "none"
            }}
          >
            Forgot password?
          </Link>
        </div>
        
        {error && (
          <div style={{ 
            padding: "0.75rem",
            backgroundColor: "#fee2e2",
            border: "1px solid #fecaca",
            borderRadius: "0.5rem",
            color: "#991b1b",
            fontSize: "0.875rem"
          }}>
            {error}
          </div>
        )}
        
        <button 
          type="submit" 
          disabled={loading} 
          style={{ 
            padding: "0.875rem",
            backgroundColor: loading ? "#94a3b8" : "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "0.5rem",
            fontSize: "1rem",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = "#2563eb";
          }}
          onMouseLeave={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = "#3b82f6";
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div style={{ 
        marginTop: "1.5rem",
        paddingTop: "1.5rem",
        borderTop: "1px solid #e2e8f0",
        textAlign: "center"
      }}>
        <p style={{ fontSize: "0.875rem", color: "#64748b" }}>
          Don't have an account?{" "}
          <Link 
            to="/signup"
            style={{ 
              color: "#3b82f6",
              textDecoration: "none",
              fontWeight: 600
            }}
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};



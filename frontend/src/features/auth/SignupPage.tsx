import { FormEvent, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { signup, verifyEmail } from "./authApi";
import { apiClient } from "@/api/client";

export const SignupPage = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [step, setStep] = useState<"form" | "verify">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      });
      setStep("verify");
    } catch (err) {
      setError("Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const tokens = await verifyEmail(email, verificationCode);
      localStorage.setItem("access_token", tokens.access_token);
      localStorage.setItem("refresh_token", tokens.refresh_token);
      // Skip organization setup and go directly to dashboard
      navigate("/app/default/dashboard", { replace: true });
    } catch (err) {
      setError("Invalid or expired verification code.");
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
        {step === "form" && "Create Account"}
        {step === "verify" && "Verify Email"}
      </h2>
      <p style={{ 
        textAlign: "center", 
        color: "#64748b", 
        marginBottom: "2rem",
        fontSize: "0.875rem"
      }}>
        {step === "form" && "Get started with Complex.io"}
        {step === "verify" && "Check your email for the verification code"}
      </p>

      {step === "form" && (
        <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#0f172a"
            }}>
              First Name
            </label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              placeholder="John"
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
              Last Name
            </label>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              placeholder="Doe"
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
              placeholder="Create a strong password"
              style={{ 
                width: "100%", 
                padding: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "0.875rem"
              }}
            />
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
            {loading ? "Creating account..." : "Start Free Trial"}
          </button>

          <div style={{ 
            marginTop: "0.5rem",
            paddingTop: "1rem",
            borderTop: "1px solid #e2e8f0",
            textAlign: "center"
          }}>
            <p style={{ fontSize: "0.875rem", color: "#64748b" }}>
              Already have an account?{" "}
              <Link 
                to="/login"
                style={{ 
                  color: "#3b82f6",
                  textDecoration: "none",
                  fontWeight: 600
                }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </form>
      )}

      {step === "verify" && (
        <form onSubmit={handleVerify} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ 
            padding: "1rem",
            backgroundColor: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: "0.5rem",
            marginBottom: "0.5rem"
          }}>
            <p style={{ fontSize: "0.875rem", color: "#1e40af" }}>
              We've sent a verification code to <strong>{email}</strong>
            </p>
          </div>

          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#0f172a"
            }}>
              Verification Code
            </label>
            <input
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              required
              placeholder="Enter 6-digit code"
              style={{ 
                width: "100%", 
                padding: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "0.875rem",
                textAlign: "center",
                letterSpacing: "0.5em",
                fontWeight: 600
              }}
            />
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
            {loading ? "Verifying..." : "Verify Account"}
          </button>
        </form>
      )}
    </div>
  );
};



import { FormEvent, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  MapPin, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Users, 
  Clock, 
  Share2, 
  X,
  CheckCircle,
  ArrowLeft
} from "lucide-react";

import { apiClient } from "@/api/client";

interface Job {
  id: number;
  posting_title: string;
  job_title: string;
  department: string;
  city: string;
  country: string;
  description?: string;
  job_type: string;
  work_mode?: string;
  salary_min?: number;
  salary_max?: number;
  salary_type?: string;
  currency?: string;
  skills?: string;
  created_at: string;
  number_of_vacancies?: number;
}

export const CareerJobDetailPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId) return;
      const res = await apiClient.get<Job>(`/career/jobs/${jobId}`);
      setJob(res.data);
    };
    fetchJob();
  }, [jobId]);

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!jobId) return;
    await apiClient.post(`/career/jobs/${jobId}/apply`, {
      candidate: { name, email, phone },
    });
    setSubmitted(true);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    });
  };

  if (!job) {
    return (
      <div style={{ 
        maxWidth: 900, 
        margin: "2rem auto", 
        padding: "0 1rem",
        textAlign: "center"
      }}>
        <p>Loading...</p>
      </div>
    );
  }

  const skills = job.skills ? job.skills.split(",").map(s => s.trim()) : [];

  return (
    <div style={{ maxWidth: 900, margin: "2rem auto", padding: "0 1rem" }}>
      {/* Back Button */}
      <button
        onClick={() => navigate("/career")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.5rem 1rem",
          backgroundColor: "white",
          border: "1px solid #e2e8f0",
          borderRadius: "0.5rem",
          cursor: "pointer",
          marginBottom: "1.5rem",
          fontSize: "0.875rem",
          color: "#64748b"
        }}
      >
        <ArrowLeft size={16} />
        Back to Career Page
      </button>

      {/* Job Header */}
      <div style={{ 
        backgroundColor: "white", 
        padding: "2rem",
        borderRadius: "0.75rem",
        border: "1px solid #e2e8f0",
        marginBottom: "1.5rem"
      }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "flex-start",
          marginBottom: "1rem"
        }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ 
              fontSize: "1.875rem", 
              fontWeight: 700, 
              marginBottom: "0.5rem",
              color: "#0f172a"
            }}>
              {job.posting_title}
            </h1>
            <p style={{ fontSize: "1.125rem", color: "#64748b" }}>
              {job.department}
            </p>
          </div>
          
          <button
            onClick={() => setShowSharePopup(true)}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#f1f5f9",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.875rem",
              fontWeight: 500
            }}
          >
            <Share2 size={16} />
            Share
          </button>
        </div>

        {/* Job Meta Info */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginTop: "1.5rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid #e2e8f0"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <MapPin size={20} color="#3b82f6" />
            <div>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                Location
              </p>
              <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                {job.city}, {job.country}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Briefcase size={20} color="#3b82f6" />
            <div>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                Employment Type
              </p>
              <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                {job.job_type}
              </p>
            </div>
          </div>

          {job.work_mode && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Clock size={20} color="#3b82f6" />
              <div>
                <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                  Workplace Type
                </p>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                  {job.work_mode}
                </p>
              </div>
            </div>
          )}

          {(job.salary_min || job.salary_max) && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <DollarSign size={20} color="#3b82f6" />
              <div>
                <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                  Salary
                </p>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                  {job.currency || "$"}{job.salary_min?.toLocaleString()} - {job.currency || "$"}{job.salary_max?.toLocaleString()}
                  {job.salary_type && ` / ${job.salary_type}`}
                </p>
              </div>
            </div>
          )}

          {job.number_of_vacancies && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Users size={20} color="#3b82f6" />
              <div>
                <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                  Vacancies
                </p>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                  {job.number_of_vacancies} {job.number_of_vacancies === 1 ? "position" : "positions"}
                </p>
              </div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Calendar size={20} color="#3b82f6" />
            <div>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                Posted Date
              </p>
              <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                {formatDate(job.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Job Description */}
      <div style={{ 
        backgroundColor: "white", 
        padding: "2rem",
        borderRadius: "0.75rem",
        border: "1px solid #e2e8f0",
        marginBottom: "1.5rem"
      }}>
        <h2 style={{ 
          fontSize: "1.25rem", 
          fontWeight: 600, 
          marginBottom: "1rem",
          color: "#0f172a"
        }}>
          Job Description
        </h2>
        <div style={{ 
          color: "#475569", 
          lineHeight: 1.7,
          whiteSpace: "pre-wrap"
        }}>
          {job.description || "No description available."}
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div style={{ marginTop: "2rem" }}>
            <h3 style={{ 
              fontSize: "1rem", 
              fontWeight: 600, 
              marginBottom: "0.75rem",
              color: "#0f172a"
            }}>
              Required Skills
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {skills.map((skill, index) => (
                <span
                  key={index}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#eff6ff",
                    color: "#3b82f6",
                    borderRadius: "9999px",
                    fontSize: "0.875rem",
                    fontWeight: 500
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Application Form */}
      <div style={{ 
        backgroundColor: "white", 
        padding: "2rem",
        borderRadius: "0.75rem",
        border: "1px solid #e2e8f0"
      }}>
        <h2 style={{ 
          fontSize: "1.25rem", 
          fontWeight: 600, 
          marginBottom: "1rem",
          color: "#0f172a"
        }}>
          Apply for this Position
        </h2>

        {submitted ? (
          <div style={{ 
            padding: "2rem",
            backgroundColor: "#f0fdf4",
            border: "1px solid #86efac",
            borderRadius: "0.5rem",
            textAlign: "center"
          }}>
            <CheckCircle size={48} color="#22c55e" style={{ margin: "0 auto 1rem" }} />
            <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "0.5rem", color: "#166534" }}>
              Application Submitted!
            </h3>
            <p style={{ color: "#15803d" }}>
              Thank you for applying. We'll review your application and get back to you soon.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleApply}
            style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
          >
            <div>
              <label style={{ 
                display: "block", 
                marginBottom: "0.5rem",
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "#0f172a"
              }}>
                Full Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your full name"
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
                Email Address *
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
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                style={{ 
                  width: "100%", 
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem"
                }}
              />
            </div>

            <button 
              type="submit" 
              style={{ 
                padding: "0.875rem 2rem",
                backgroundColor: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2563eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#3b82f6";
              }}
            >
              Submit Application
            </button>
          </form>
        )}
      </div>

      {/* Share Popup */}
      {showSharePopup && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
          onClick={() => setShowSharePopup(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "2rem",
              borderRadius: "0.75rem",
              maxWidth: 500,
              width: "90%",
              position: "relative"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowSharePopup(false)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "0.5rem",
                borderRadius: "0.375rem"
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ 
              fontSize: "1.25rem", 
              fontWeight: 600, 
              marginBottom: "1rem",
              color: "#0f172a"
            }}>
              Share this Job
            </h3>

            <p style={{ 
              fontSize: "0.875rem", 
              color: "#64748b",
              marginBottom: "1.5rem"
            }}>
              Copy the link below to share this job opening with others
            </p>

            <div style={{ 
              display: "flex", 
              gap: "0.75rem",
              alignItems: "center"
            }}>
              <input
                type="text"
                value={window.location.href}
                readOnly
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  backgroundColor: "#f8fafc"
                }}
              />
              <button
                onClick={handleShare}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: copied ? "#22c55e" : "#3b82f6",
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  whiteSpace: "nowrap"
                }}
              >
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


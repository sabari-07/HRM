import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Bookmark, BookmarkCheck, MapPin, Briefcase, Calendar } from "lucide-react";

import { apiClient } from "@/api/client";

interface Job {
  id: number;
  posting_title: string;
  job_title: string;
  city: string;
  country: string;
  job_type: string;
  created_at: string;
  work_mode?: string;
  department?: string;
}

export const CareerPage = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedJobIds, setSavedJobIds] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<"gallery" | "table">("gallery");
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      const res = await apiClient.get<Job[]>("/career/jobs");
      setJobs(res.data);
      setFilteredJobs(res.data);
    };
    fetchJobs();

    // Load saved jobs from localStorage
    const saved = localStorage.getItem("savedJobs");
    if (saved) {
      setSavedJobIds(new Set(JSON.parse(saved)));
    }
  }, []);

  useEffect(() => {
    let filtered = jobs;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (job) =>
          job.posting_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.job_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.department?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by saved jobs
    if (showSavedOnly) {
      filtered = filtered.filter((job) => savedJobIds.has(job.id));
    }

    setFilteredJobs(filtered);
  }, [searchQuery, jobs, showSavedOnly, savedJobIds]);

  const toggleSaveJob = (jobId: number) => {
    const newSavedJobs = new Set(savedJobIds);
    if (newSavedJobs.has(jobId)) {
      newSavedJobs.delete(jobId);
    } else {
      newSavedJobs.add(jobId);
    }
    setSavedJobIds(newSavedJobs);
    localStorage.setItem("savedJobs", JSON.stringify(Array.from(newSavedJobs)));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <div style={{ maxWidth: 1200, margin: "2rem auto", padding: "0 1rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "0.5rem" }}>
          Career Opportunities
        </h1>
        <p style={{ color: "#64748b" }}>
          Explore our open positions and find your next career move
        </p>
      </div>

      {/* Search and Filters */}
      <div style={{ 
        display: "flex", 
        gap: "1rem", 
        marginBottom: "1.5rem",
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <div style={{ 
          flex: 1, 
          minWidth: 300,
          position: "relative" 
        }}>
          <Search 
            size={18} 
            style={{ 
              position: "absolute", 
              left: 12, 
              top: "50%", 
              transform: "translateY(-50%)",
              color: "#94a3b8"
            }} 
          />
          <input
            type="text"
            placeholder="Search jobs by title, location, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem 0.75rem 2.5rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem"
            }}
          />
        </div>

        <button
          onClick={() => setShowSavedOnly(!showSavedOnly)}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: showSavedOnly ? "#3b82f6" : "white",
            color: showSavedOnly ? "white" : "#0f172a",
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
          <Bookmark size={16} />
          Saved Jobs ({savedJobIds.size})
        </button>

        <div style={{ 
          display: "flex", 
          gap: "0.5rem",
          border: "1px solid #e2e8f0",
          borderRadius: "0.5rem",
          padding: "0.25rem",
          backgroundColor: "white"
        }}>
          <button
            onClick={() => setViewMode("gallery")}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: viewMode === "gallery" ? "#f1f5f9" : "transparent",
              border: "none",
              borderRadius: "0.375rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: 500
            }}
          >
            Gallery
          </button>
          <button
            onClick={() => setViewMode("table")}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: viewMode === "table" ? "#f1f5f9" : "transparent",
              border: "none",
              borderRadius: "0.375rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: 500
            }}
          >
            Table
          </button>
        </div>
      </div>

      {/* Results Count */}
      <p style={{ marginBottom: "1rem", color: "#64748b", fontSize: "0.875rem" }}>
        {filteredJobs.length} {filteredJobs.length === 1 ? "position" : "positions"} found
      </p>

      {/* Gallery View */}
      {viewMode === "gallery" && (
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", 
          gap: "1.5rem" 
        }}>
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              style={{
                padding: "1.5rem",
                borderRadius: "0.75rem",
                background: "white",
                border: "1px solid #e2e8f0",
                position: "relative",
                transition: "all 0.2s",
                cursor: "pointer"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(15,23,42,0.1)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSaveJob(job.id);
                }}
                style={{
                  position: "absolute",
                  top: "1rem",
                  right: "1rem",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "0.5rem",
                  borderRadius: "0.375rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#f1f5f9";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                {savedJobIds.has(job.id) ? (
                  <BookmarkCheck size={20} color="#3b82f6" />
                ) : (
                  <Bookmark size={20} color="#94a3b8" />
                )}
              </button>

              <Link
                to={`/career/jobs/${job.id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "block"
                }}
              >
                <h3 style={{ 
                  fontSize: "1.125rem", 
                  fontWeight: 600, 
                  marginBottom: "0.5rem",
                  color: "#0f172a",
                  paddingRight: "2rem"
                }}>
                  {job.posting_title}
                </h3>
                
                {job.department && (
                  <p style={{ 
                    fontSize: "0.875rem", 
                    color: "#64748b",
                    marginBottom: "1rem"
                  }}>
                    {job.department}
                  </p>
                )}

                <div style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  gap: "0.5rem",
                  marginTop: "1rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <MapPin size={16} color="#64748b" />
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                      {job.city}, {job.country}
                    </span>
                  </div>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Briefcase size={16} color="#64748b" />
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                      {job.job_type}
                      {job.work_mode && ` • ${job.work_mode}`}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Calendar size={16} color="#64748b" />
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                      Posted {formatDate(job.created_at)}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Table View */}
      {viewMode === "table" && (
        <div style={{ 
          backgroundColor: "white", 
          borderRadius: "0.75rem",
          border: "1px solid #e2e8f0",
          overflow: "hidden"
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "left", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Position
                </th>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "left", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Department
                </th>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "left", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Location
                </th>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "left", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Type
                </th>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "left", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Posted
                </th>
                <th style={{ 
                  padding: "1rem", 
                  textAlign: "center", 
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  width: 80
                }}>
                  Save
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr 
                  key={job.id}
                  style={{ 
                    borderBottom: "1px solid #e2e8f0",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <td style={{ padding: "1rem" }}>
                    <Link
                      to={`/career/jobs/${job.id}`}
                      style={{
                        textDecoration: "none",
                        color: "#0f172a",
                        fontWeight: 600,
                        fontSize: "0.875rem"
                      }}
                    >
                      {job.posting_title}
                    </Link>
                  </td>
                  <td style={{ padding: "1rem", fontSize: "0.875rem", color: "#64748b" }}>
                    {job.department || "-"}
                  </td>
                  <td style={{ padding: "1rem", fontSize: "0.875rem", color: "#64748b" }}>
                    {job.city}, {job.country}
                  </td>
                  <td style={{ padding: "1rem", fontSize: "0.875rem", color: "#64748b" }}>
                    {job.job_type}
                  </td>
                  <td style={{ padding: "1rem", fontSize: "0.875rem", color: "#64748b" }}>
                    {formatDate(job.created_at)}
                  </td>
                  <td style={{ padding: "1rem", textAlign: "center" }}>
                    <button
                      onClick={() => toggleSaveJob(job.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: "0.5rem",
                        borderRadius: "0.375rem",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f1f5f9";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      {savedJobIds.has(job.id) ? (
                        <BookmarkCheck size={18} color="#3b82f6" />
                      ) : (
                        <Bookmark size={18} color="#94a3b8" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {filteredJobs.length === 0 && (
        <div style={{ 
          textAlign: "center", 
          padding: "4rem 2rem",
          backgroundColor: "white",
          borderRadius: "0.75rem",
          border: "1px solid #e2e8f0"
        }}>
          <p style={{ fontSize: "1.125rem", color: "#64748b", marginBottom: "0.5rem" }}>
            No positions found
          </p>
          <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>
            {showSavedOnly 
              ? "You haven't saved any jobs yet" 
              : "Try adjusting your search criteria"}
          </p>
        </div>
      )}
    </div>
  );
};


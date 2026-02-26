import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Filter, FileText, Columns3 } from "lucide-react";
import { apiClient } from "@/api/client";

interface Candidate {
  id: number;
  org_id: number;
  name: string;
  email: string;
  phone?: string;
  gender?: string;
  source?: string;
  resume_url?: string;
  resume_score?: number;
  created_at: string;
}

export const CandidatesListPage = () => {
  const { orgSlug } = useParams();
  const navigate = useNavigate();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState<string | null>(null);
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [filters, setFilters] = useState({
    source: [] as string[],
    resumeScoreOperator: "",
    resumeScoreValue: "",
    assignedRecruiter: [] as string[],
    hiringManager: [] as string[],
    department: [] as string[],
    gender: [] as string[],
  });

  // Column visibility
  const [visibleColumns, setVisibleColumns] = useState({
    candidateName: true,
    email: true,
    source: true,
    appliedOn: true,
    resume: true,
    gender: true,
    department: true,
    hiringManager: true,
    assignedRecruiter: true,
    rating: true,
  });

  useEffect(() => {
    fetchCandidates();
  }, [orgSlug]);

  const fetchCandidates = async () => {
    try {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      
      setOrgId(org.id);
      // Fetch all candidates for the organization
      const candidatesRes = await apiClient.get<Candidate[]>("/candidates", {
        params: { org_id: "default" },
      });
      console.log("Fetched all candidates:", candidatesRes.data);
      setCandidates(candidatesRes.data);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCandidateClick = (candidateId: number) => {
    navigate(`/app/${orgSlug}/candidates/${candidateId}`, {
      state: { from: `/app/${orgSlug}/candidates` }
    });
  };

  const handleViewResume = (resumeUrl: string) => {
    setSelectedResumeUrl(resumeUrl);
    setShowResumeModal(true);
  };

  const closeResumeModal = () => {
    setShowResumeModal(false);
    setSelectedResumeUrl(null);
  };

  const applyFilters = () => {
    // TODO: Implement filtering logic
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      source: [],
      resumeScoreOperator: "",
      resumeScoreValue: "",
      assignedRecruiter: [],
      hiringManager: [],
      department: [],
      gender: [],
    });
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Candidates</h1>
      </div>

      {/* Filters and Column Selection */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <Filter size={16} />
          Filters
        </button>
        
        <div className="relative">
          <button
            onClick={() => setShowColumns(!showColumns)}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Columns3 size={16} />
            Columns
          </button>
          
          {/* Column Selection Dropdown */}
          {showColumns && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-4">
              <h3 className="font-semibold mb-3">Select Columns</h3>
              {Object.entries(visibleColumns).map(([key, value]) => (
                <label key={key} className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) =>
                      setVisibleColumns({ ...visibleColumns, [key]: e.target.checked })
                    }
                    className="rounded"
                  />
                  <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                </label>
              ))}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowColumns(false)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowColumns(false)}
                  className="flex-1 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filter Sidebar */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20" onClick={() => setShowFilters(false)}>
          <div
            className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold mb-4">Filter Candidates</h2>

            {/* Source Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Source
              </label>
              <div className="ml-6 space-y-2">
                {["Career Site", "LinkedIn", "Indeed", "Reference", "Social Media", "Direct Entry"].map((source) => (
                  <label key={source} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>{source}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Resume Score Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Resume Score
              </label>
              <div className="ml-6 space-y-2">
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                  <option value="">Select operator</option>
                  <option value="<">Less than (&lt;)</option>
                  <option value=">">Greater than (&gt;)</option>
                  <option value="=">Equal to (=)</option>
                </select>
                <input
                  type="number"
                  placeholder="Enter score"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  min="0"
                  max="100"
                />
              </div>
            </div>

            {/* Assigned Recruiter Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Assigned Recruiter
              </label>
            </div>

            {/* Hiring Manager Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Hiring Manager
              </label>
            </div>

            {/* Department Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Department
              </label>
            </div>

            {/* Gender Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Gender
              </label>
              <div className="ml-6 space-y-2">
                {["Male", "Female", "Preferred Not to Say"].map((gender) => (
                  <label key={gender} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>{gender}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-6">
              <button
                onClick={clearFilters}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Clear
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidates Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {visibleColumns.candidateName && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Candidate Name
                </th>
              )}
              {visibleColumns.email && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Email
                </th>
              )}
              {visibleColumns.source && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Source
                </th>
              )}
              {visibleColumns.appliedOn && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Applied/Added On
                </th>
              )}
              {visibleColumns.resume && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Resume
                </th>
              )}
              {visibleColumns.gender && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Gender
                </th>
              )}
              {visibleColumns.department && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Department
                </th>
              )}
              {visibleColumns.hiringManager && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Hiring Manager
                </th>
              )}
              {visibleColumns.assignedRecruiter && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Assigned Recruiter
                </th>
              )}
              {visibleColumns.rating && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Rating
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {candidates.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-8 text-center text-gray-500">
                  No candidates found.
                </td>
              </tr>
            ) : (
              candidates.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-gray-50">
                  {visibleColumns.candidateName && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleCandidateClick(candidate.id)}
                        className="text-primary-600 hover:underline font-medium"
                      >
                        {candidate.name}
                      </button>
                    </td>
                  )}
                  {visibleColumns.email && (
                    <td className="px-6 py-4 text-gray-700">{candidate.email}</td>
                  )}
                  {visibleColumns.source && (
                    <td className="px-6 py-4 text-gray-700">{candidate.source || "-"}</td>
                  )}
                  {visibleColumns.appliedOn && (
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(candidate.created_at).toLocaleDateString()}
                    </td>
                  )}
                  {visibleColumns.resume && (
                    <td className="px-6 py-4">
                      {candidate.resume_url ? (
                        <button
                          onClick={() => handleViewResume(candidate.resume_url!)}
                          className="p-2 hover:bg-primary-50 rounded-lg transition-colors"
                          title="View Resume"
                        >
                          <FileText size={20} className="text-primary-600" />
                        </button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  )}
                  {visibleColumns.gender && (
                    <td className="px-6 py-4 text-gray-700">{candidate.gender || "-"}</td>
                  )}
                  {visibleColumns.department && (
                    <td className="px-6 py-4 text-gray-700">-</td>
                  )}
                  {visibleColumns.hiringManager && (
                    <td className="px-6 py-4 text-gray-700">-</td>
                  )}
                  {visibleColumns.assignedRecruiter && (
                    <td className="px-6 py-4 text-gray-700">-</td>
                  )}
                  {visibleColumns.rating && (
                    <td className="px-6 py-4 text-gray-700">
                      {candidate.resume_score ? `${candidate.resume_score}%` : "-"}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Resume Modal */}
      {showResumeModal && selectedResumeUrl && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={closeResumeModal}
        >
          <div 
            className="bg-white rounded-lg w-full max-w-5xl h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Resume Preview</h3>
              <div className="flex gap-2">
                <a
                  href={`http://localhost:8000${selectedResumeUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Open in New Tab
                </a>
                <button
                  onClick={closeResumeModal}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <iframe
                src={`http://localhost:8000${selectedResumeUrl}`}
                className="w-full h-full border-0"
                title="Resume Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

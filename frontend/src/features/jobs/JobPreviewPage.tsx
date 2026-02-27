import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Plus,
  Filter,
  Columns3,
  Eye,
  Phone,
  MoreVertical,
  ChevronDown,
  FileText,
} from "lucide-react";
import { apiClient } from "@/api/client";

interface Job {
  id: string | number;
  org_id: string | number;
  posting_title: string;
  job_title: string;
  department: string;
  status: string;
  industry: string;
  job_type: string;
  work_mode: string;
  city: string;
  country: string;
  description?: string;
  created_at: string;
  pipeline_stages?: string[];
}

interface Candidate {
  id: string | number;
  name: string;
  email: string;
  phone?: string;
  source?: string;
  resume_url?: string;
  resume_score?: number;
  gender?: string;
  current_stage?: string;
  created_at: string;
}

interface PipelineStage {
  name: string;
  count: number;
}

export const JobPreviewPage = () => {
  const { orgSlug, jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState<string | null>(null);

  // Calculate pipeline stage counts from candidates
  const getPipelineStages = (): PipelineStage[] => {
    // Get stages from job data or use default
    const stages = job?.pipeline_stages || ["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"];
    
    const stageCounts: { [key: string]: number } = {};
    
    // Initialize all stages with 0
    stages.forEach(stage => {
      stageCounts[stage] = 0;
    });

    // Count candidates in each stage
    candidates.forEach(candidate => {
      const stage = candidate.current_stage || stages[0]; // Default to first stage
      if (stageCounts.hasOwnProperty(stage)) {
        stageCounts[stage]++;
      }
    });

    return stages.map(stage => ({
      name: stage,
      count: stageCounts[stage]
    }));
  };

  const pipelineStages = getPipelineStages();

  const [visibleColumns, setVisibleColumns] = useState({
    name: true,
    source: true,
    stage: true,
    resumeScore: true,
    appliedOn: true,
    resume: true,
    gender: true,
    action: true,
  });

  useEffect(() => {
    fetchJobDetails();
    fetchCandidates();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      const response = await apiClient.get(`/jobs/${jobId}`, {
        params: { org_id: "default" },
      });
      setJob(response.data);
    } catch (error) {
      console.error("Failed to fetch job:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await apiClient.get(`/jobs/${jobId}/applications`, {
        params: { org_id: "default" },
      });
      console.log("Fetched candidates for job:", response.data);
      setCandidates(response.data);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await apiClient.patch(`/jobs/${jobId}`, 
        { status: newStatus },
        { params: { org_id: "default" } }
      );
      setJob(job ? { ...job, status: newStatus } : null);
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleExport = () => {
    console.log("Exporting candidates...");
    // TODO: Implement export functionality
  };

  const handleAddManually = () => {
    navigate(`/app/${orgSlug}/jobs/${jobId}/add-candidate`);
    setShowAddMenu(false);
  };

  const handleAddBulk = () => {
    navigate(`/app/${orgSlug}/jobs/${jobId}/bulk-import`);
    setShowAddMenu(false);
  };

  const handleViewCandidate = (candidateId: string | number) => {
    // Create list of candidate IDs for navigation
    const candidateIds = candidates.map(c => String(c.id));
    
    navigate(`/app/${orgSlug}/candidates/${candidateId}`, {
      state: { 
        from: `/app/${orgSlug}/jobs/${jobId}/preview`,
        jobId: jobId,
        candidatesList: candidateIds
      }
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

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!job) {
    return <div className="p-6">Job not found</div>;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/app/${orgSlug}/jobs`)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold">{job.posting_title}</h1>
            <p className="text-gray-600">{job.job_title}</p>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronDown size={20} />
            </button>
            {showMoreMenu && (
              <div className="absolute left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button
                  onClick={() => handleStatusChange("open")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  Open
                </button>
                <button
                  onClick={() => handleStatusChange("draft")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  Draft
                </button>
                <button
                  onClick={() => handleStatusChange("on_hold")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  On Hold
                </button>
                <button
                  onClick={() => handleStatusChange("closed")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  Closed
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Download size={16} />
            Export
          </button>
          <div className="relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus size={16} />
              Add Candidate
            </button>
            {showAddMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button
                  onClick={handleAddManually}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  Add Manually
                </button>
                <button
                  onClick={handleAddBulk}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50"
                >
                  Add in Bulk
                </button>
              </div>
            )}
          </div>
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Status Badge */}
      <div className="mb-6">
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            job.status === "open"
              ? "bg-green-100 text-green-800"
              : job.status === "draft"
              ? "bg-gray-100 text-gray-800"
              : job.status === "on_hold"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {job.status}
        </span>
      </div>

      {/* Hiring Pipeline */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Hiring Pipeline</h2>
        <div className="flex items-center gap-2 overflow-x-auto">
          {pipelineStages.map((stage, index) => (
            <div key={stage.name} className="flex items-center">
              <div className="px-4 py-3 bg-primary-50 border border-primary-200 rounded-lg min-w-[140px]">
                <div className="text-sm font-medium text-primary-700">
                  {stage.name}
                </div>
                <div className="text-2xl font-bold text-primary-900">
                  {stage.count}
                </div>
              </div>
              {index < pipelineStages.length - 1 && (
                <div className="w-8 h-0.5 bg-gray-300 mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Filters and Columns */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <Filter size={16} />
          Filters
        </button>

        <button
          onClick={() => setShowColumns(!showColumns)}
          className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <Columns3 size={16} />
          Columns
        </button>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {visibleColumns.name && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Candidate Name
                </th>
              )}
              {visibleColumns.source && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Source
                </th>
              )}
              {visibleColumns.stage && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Stage
                </th>
              )}
              {visibleColumns.resumeScore && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Resume Score
                </th>
              )}
              {visibleColumns.appliedOn && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Applied On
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
              {visibleColumns.action && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Action
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {candidates.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-8 text-center text-gray-500"
                >
                  No candidates yet. Add your first candidate!
                </td>
              </tr>
            ) : (
              candidates.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-gray-50">
                  {visibleColumns.name && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewCandidate(candidate.id)}
                        className="text-primary-600 hover:underline font-medium"
                      >
                        {candidate.name}
                      </button>
                    </td>
                  )}
                  {visibleColumns.source && (
                    <td className="px-6 py-4 text-gray-700">
                      {candidate.source || "-"}
                    </td>
                  )}
                  {visibleColumns.stage && (
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          candidate.current_stage === "Hired"
                            ? "bg-green-100 text-green-800"
                            : candidate.current_stage === "Disqualified"
                            ? "bg-red-100 text-red-800"
                            : candidate.current_stage === "Offered"
                            ? "bg-purple-100 text-purple-800"
                            : candidate.current_stage === "Interview"
                            ? "bg-blue-100 text-blue-800"
                            : candidate.current_stage === "Screening"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {candidate.current_stage || "Sourced"}
                      </span>
                    </td>
                  )}
                  {visibleColumns.resumeScore && (
                    <td className="px-6 py-4 text-gray-700">
                      {candidate.resume_score
                        ? `${candidate.resume_score}%`
                        : "-"}
                    </td>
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
                        "-"
                      )}
                    </td>
                  )}
                  {visibleColumns.gender && (
                    <td className="px-6 py-4 text-gray-700">
                      {candidate.gender || "-"}
                    </td>
                  )}
                  {visibleColumns.action && (
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewCandidate(candidate.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="View Profile"
                        >
                          <Eye size={16} className="text-gray-600" />
                        </button>
                        <button
                          onClick={() =>
                            window.open(`tel:${candidate.phone}`)
                          }
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Call"
                          disabled={!candidate.phone}
                        >
                          <Phone size={16} className="text-gray-600" />
                        </button>
                      </div>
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

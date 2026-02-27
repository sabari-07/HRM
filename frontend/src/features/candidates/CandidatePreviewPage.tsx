import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, Edit } from "lucide-react";
import { apiClient } from "@/api/client";
import { ResumeSection } from "./sections/ResumeSection";
import { ActivitiesSection } from "./sections/ActivitiesSection";
import { InterviewsSection } from "./sections/InterviewsSection";
import { NotesSection } from "./sections/NotesSection";
import { FeedbackSection } from "./sections/FeedbackSection";
import { TasksSection } from "./sections/TasksSection";
import { EmailsSection } from "./sections/EmailsSection";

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

interface Job {
  id: string | number;
  pipeline_stages?: string[];
}

type TabType = "resume" | "activities" | "interviews" | "notes" | "feedback" | "tasks" | "emails";

export const CandidatePreviewPage = () => {
  const { orgSlug, candidateId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [candidatesList, setCandidatesList] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<TabType>("resume");
  const [pipelineStatus, setPipelineStatus] = useState("Under Review");
  const [showStatusEdit, setShowStatusEdit] = useState(false);
  const [status, setStatus] = useState("Active");

  // Get pipeline stages from job or use default
  const pipelineStages = job?.pipeline_stages || ["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"];

  // Get the referrer and job_id from location state
  const getReferrer = () => {
    const state = location.state as { from?: string; jobId?: string; candidatesList?: string[] } | null;
    return state?.from || `/app/${orgSlug}/candidates`;
  };

  const getJobId = () => {
    const state = location.state as { from?: string; jobId?: string; candidatesList?: string[] } | null;
    return state?.jobId;
  };

  const getCandidatesList = () => {
    const state = location.state as { from?: string; jobId?: string; candidatesList?: string[] } | null;
    return state?.candidatesList || [];
  };

  useEffect(() => {
    fetchCandidate();
    
    // Get candidates list from location state or fetch from job
    const listFromState = getCandidatesList();
    if (listFromState.length > 0) {
      setCandidatesList(listFromState);
      const index = listFromState.findIndex(id => id === candidateId);
      setCurrentIndex(index);
    } else {
      // Fetch candidates list from job if available
      const jobId = getJobId();
      if (jobId) {
        fetchCandidatesListFromJob(jobId);
      }
    }
    
    // Fetch job details to get pipeline stages
    const jobId = getJobId();
    if (jobId) {
      fetchJobDetails(jobId);
    }
  }, [candidateId]);

  const fetchJobDetails = async (jobId: string) => {
    try {
      const response = await apiClient.get(`/jobs/${jobId}`, {
        params: { org_id: "default" }
      });
      setJob(response.data);
    } catch (error) {
      console.error("Failed to fetch job details:", error);
    }
  };

  const fetchCandidatesListFromJob = async (jobId: string) => {
    try {
      const response = await apiClient.get(`/jobs/${jobId}/applications`, {
        params: { org_id: "default" }
      });
      const ids = response.data.map((app: any) => app.id);
      setCandidatesList(ids);
      const index = ids.findIndex((id: string) => id === candidateId);
      setCurrentIndex(index);
    } catch (error) {
      console.error("Failed to fetch candidates list:", error);
    }
  };

  const fetchCandidate = async () => {
    try {
      const response = await apiClient.get<Candidate>(`/candidates/${candidateId}`);
      setCandidate(response.data);
      
      // If we have a job_id, fetch the application to get the current stage
      const jobId = getJobId();
      if (jobId) {
        try {
          const applicationsResponse = await apiClient.get(`/jobs/${jobId}/applications`, {
            params: { org_id: "default" }
          });
          const application = applicationsResponse.data.find((app: any) => app.id === candidateId);
          if (application && application.current_stage) {
            setPipelineStatus(application.current_stage);
          }
        } catch (error) {
          console.error("Failed to fetch application stage:", error);
        }
      }
    } catch (error) {
      console.error("Failed to fetch candidate:", error);
    }
  };

  const handleDisqualify = () => {
    // Use the last stage from pipeline stages (typically "Disqualified")
    const disqualifiedStage = pipelineStages[pipelineStages.length - 1];
    if (confirm("Are you sure you want to disqualify this candidate?")) {
      setPipelineStatus(disqualifiedStage);
      handleStageChange(disqualifiedStage);
    }
  };

  const handleStageChange = async (newStage: string) => {
    const jobId = getJobId();
    if (!jobId) {
      console.log("No job context - stage change not saved");
      return;
    }

    try {
      await apiClient.patch(`/jobs/${jobId}/applications/${candidateId}/stage`, null, {
        params: { 
          org_id: "default",
          stage: newStage
        }
      });
      console.log("Stage updated successfully");
    } catch (error) {
      console.error("Failed to update stage:", error);
      alert("Failed to update candidate stage");
    }
  };

  const handlePreviousCandidate = () => {
    if (currentIndex > 0 && candidatesList.length > 0) {
      const prevCandidateId = candidatesList[currentIndex - 1];
      navigate(`/app/${orgSlug}/candidates/${prevCandidateId}`, {
        state: {
          from: getReferrer(),
          jobId: getJobId(),
          candidatesList: candidatesList
        },
        replace: true
      });
    }
  };

  const handleNextCandidate = () => {
    if (currentIndex < candidatesList.length - 1 && candidatesList.length > 0) {
      const nextCandidateId = candidatesList[currentIndex + 1];
      navigate(`/app/${orgSlug}/candidates/${nextCandidateId}`, {
        state: {
          from: getReferrer(),
          jobId: getJobId(),
          candidatesList: candidatesList
        },
        replace: true
      });
    }
  };

  const handleUpdateStatus = () => {
    // TODO: Implement status update
    setShowStatusEdit(false);
  };

  if (!candidate) {
    return <div className="p-6">Loading...</div>;
  }

  const tabs: { id: TabType; label: string }[] = [
    { id: "resume", label: "Resume/CV" },
    { id: "activities", label: "Activities" },
    { id: "interviews", label: "Interviews" },
    { id: "notes", label: "Notes" },
    { id: "feedback", label: "Feedback" },
    { id: "tasks", label: "Tasks" },
    { id: "emails", label: "Emails" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(getReferrer())}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronLeft size={20} />
            </button>
            <h1 className="text-2xl font-bold">{candidate.name}</h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Pipeline Status Dropdown */}
            <select
              value={pipelineStatus}
              onChange={(e) => {
                setPipelineStatus(e.target.value);
                handleStageChange(e.target.value);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {pipelineStages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>

            {/* Disqualify Button */}
            <button
              onClick={handleDisqualify}
              className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
            >
              Disqualify
            </button>

            {/* Navigation Arrows */}
            <button
              onClick={handlePreviousCandidate}
              disabled={currentIndex <= 0 || candidatesList.length === 0}
              className={`p-2 border border-gray-300 rounded-lg ${
                currentIndex <= 0 || candidatesList.length === 0
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50"
              }`}
              title="Previous Candidate"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={handleNextCandidate}
              disabled={currentIndex >= candidatesList.length - 1 || candidatesList.length === 0}
              className={`p-2 border border-gray-300 rounded-lg ${
                currentIndex >= candidatesList.length - 1 || candidatesList.length === 0
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50"
              }`}
              title="Next Candidate"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex gap-6 p-6">
        {/* Main Content */}
        <div className="flex-1">
          {activeTab === "resume" && <ResumeSection candidate={candidate} />}
          {activeTab === "activities" && <ActivitiesSection candidateId={candidate.id} />}
          {activeTab === "interviews" && <InterviewsSection candidateId={candidate.id} />}
          {activeTab === "notes" && <NotesSection candidateId={candidate.id} />}
          {activeTab === "feedback" && <FeedbackSection candidateId={candidate.id} />}
          {activeTab === "tasks" && <TasksSection candidateId={candidate.id} />}
          {activeTab === "emails" && <EmailsSection candidateId={candidate.id} />}
        </div>

        {/* Right Sidebar */}
        <div className="w-80 space-y-4">
          {/* Status Section */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Status</h3>
              <button
                onClick={() => setShowStatusEdit(true)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <Edit size={16} />
              </button>
            </div>
            <div className="text-sm">
              <span
                className={`px-3 py-1 rounded-full ${
                  pipelineStatus === "Hired"
                    ? "bg-green-100 text-green-800"
                    : pipelineStatus === "Disqualified"
                    ? "bg-red-100 text-red-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {pipelineStatus}
              </span>
            </div>
          </div>

          {/* Basic Details Section */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold mb-3">Basic Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600">Email:</span>
                <p className="font-medium">{candidate.email}</p>
              </div>
              {candidate.phone && (
                <div>
                  <span className="text-gray-600">Phone:</span>
                  <p className="font-medium">{candidate.phone}</p>
                </div>
              )}
              {candidate.gender && (
                <div>
                  <span className="text-gray-600">Gender:</span>
                  <p className="font-medium">{candidate.gender}</p>
                </div>
              )}
              {candidate.source && (
                <div>
                  <span className="text-gray-600">Source:</span>
                  <p className="font-medium">{candidate.source}</p>
                </div>
              )}
              <div>
                <span className="text-gray-600">Applied On:</span>
                <p className="font-medium">
                  {new Date(candidate.created_at).toLocaleDateString()}
                </p>
              </div>
              {candidate.resume_score && (
                <div>
                  <span className="text-gray-600">Resume Score:</span>
                  <p className="font-medium">{candidate.resume_score}%</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Edit Modal */}
      {showStatusEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Update Status</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleUpdateStatus}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Update
              </button>
              <button
                onClick={() => setShowStatusEdit(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

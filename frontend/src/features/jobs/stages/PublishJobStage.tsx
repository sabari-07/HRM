import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Copy, Check } from "lucide-react";
import { apiClient } from "@/api/client";
import { JobFormData } from "../CreateJobPage";

interface Props {
  data: JobFormData;
  onPrevious: (data?: Partial<JobFormData>) => void;
}

export const PublishJobStage = ({ data, onPrevious }: Props) => {
  const navigate = useNavigate();
  const { orgSlug } = useParams();
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [jobId, setJobId] = useState<string | number | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      // Ensure org_id is set and skills is an array
      const jobData = {
        ...data,
        org_id: data.org_id || "default",
        skills: data.skills || []
      };
      
      console.log("Publishing job with data:", jobData);
      
      // Create the job
      const response = await apiClient.post("/jobs/", jobData);
      console.log("Job created:", response.data);
      setJobId(response.data.id);
      
      // Publish the job
      await apiClient.post(`/jobs/${response.data.id}/publish`, null, {
        params: { org_id: jobData.org_id },
      });
      
      setPublished(true);
      setShowSuccessModal(true);
    } catch (error: any) {
      console.error("Failed to publish job:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.detail || error.message || "Failed to publish job. Please try again.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/app/${orgSlug}/careers/${jobId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBack = () => {
    if (published) {
      navigate(`/app/${orgSlug}/jobs`);
    } else {
      onPrevious();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-6">Job Opening Summary</h2>

        {/* Summary Table */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <span className="text-sm text-gray-600">Posting Title</span>
            <p className="font-medium">{data.posting_title}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Job Title</span>
            <p className="font-medium">{data.job_title}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Department</span>
            <p className="font-medium">{data.department}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Industry</span>
            <p className="font-medium">{data.industry}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Job Type</span>
            <p className="font-medium capitalize">{data.job_type}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Vacancies</span>
            <p className="font-medium">{data.number_of_vacancies}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Target Hire Date</span>
            <p className="font-medium">
              {new Date(data.target_hire_date).toLocaleDateString()}
            </p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Work Mode</span>
            <p className="font-medium">{data.work_mode}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Location</span>
            <p className="font-medium">
              {data.city}, {data.state_province}, {data.country}
            </p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Status</span>
            <p className="font-medium">
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  published
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {published ? "Open" : "Draft"}
              </span>
            </p>
          </div>
        </div>

        {/* Hiring Pipeline */}
        <div>
          <h3 className="font-semibold mb-4">Hiring Pipeline</h3>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {(data.pipeline_stages || ["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"]).map(
              (stage, index, arr) => (
                <div key={`${stage}-${index}`} className="flex items-center">
                  <div className="px-4 py-2 bg-primary-100 text-primary-700 rounded-lg whitespace-nowrap">
                    {stage}
                  </div>
                  {index < arr.length - 1 && <div className="w-8 h-0.5 bg-gray-300 mx-2" />}
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          {published ? "Back to Jobs" : "Previous"}
        </button>
        {!published ? (
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {publishing ? "Publishing..." : "Publish"}
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied!" : "Copy Application Link"}
            </button>
          </div>
        )}
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Job Posted Successfully!</h3>
              <p className="text-gray-600 mb-6">
                Your job opening is now live and accepting applications.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-sm text-gray-600 mb-2">Application Link:</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/app/${orgSlug}/careers/${jobId}`}
                    className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="p-2 hover:bg-gray-200 rounded"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(`/app/${orgSlug}/careers/${jobId}`)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  View Job Post
                </button>
                <button
                  onClick={() => {
                    setShowSuccessModal(false);
                    navigate(`/app/${orgSlug}/jobs`);
                  }}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

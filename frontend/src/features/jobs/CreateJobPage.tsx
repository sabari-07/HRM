import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { JobInformationStage } from "./stages/JobInformationStage";
import { ApplicationDetailsStage } from "./stages/ApplicationDetailsStage";
import { HiringPipelineStage } from "./stages/HiringPipelineStage";
import { PublishJobStage } from "./stages/PublishJobStage";

export type JobFormData = {
  // Job Information
  org_id?: string | number;
  posting_title: string;
  job_title: string;
  department: string;
  number_of_vacancies: number;
  industry: string;
  job_type: string;
  opening_date?: string;
  target_hire_date: string;
  education?: string;
  work_experience_level?: string;
  salary_min?: number;
  salary_max?: number;
  salary_type?: string;
  currency?: string;
  skills: string[];
  work_mode: string;
  address: string;
  city: string;
  country: string;
  state_province: string;
  postal_code: string;
  description?: string;
  urgent: boolean;
  
  // Application Details
  application_questions: number[];
  
  // Hiring Pipeline
  pipeline_id?: number;
  pipeline_stages?: string[];  // Add this to store the actual stages
  pipelines?: Array<{
    id: number;
    name: string;
    stages: string[];
  }>;
};

export const CreateJobPage = () => {
  const navigate = useNavigate();
  const { orgSlug } = useParams();
  const [currentStage, setCurrentStage] = useState(1);
  const [formData, setFormData] = useState<Partial<JobFormData>>({
    skills: [],
    work_mode: "In Office",
    urgent: false,
    application_questions: [],
  });

  const stages = [
    { number: 1, name: "Job Information" },
    { number: 2, name: "Application Details" },
    { number: 3, name: "Hiring Pipeline" },
    { number: 4, name: "Publish Job" },
  ];

  const handleNext = (data: Partial<JobFormData>) => {
    setFormData({ ...formData, ...data });
    setCurrentStage(currentStage + 1);
  };

  const handlePrevious = (data?: Partial<JobFormData>) => {
    if (data) {
      setFormData({ ...formData, ...data });
    }
    setCurrentStage(currentStage - 1);
  };

  const handleCancel = () => {
    navigate(`/app/${orgSlug}/jobs`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Stage Indicator */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Create Job Opening</h1>
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
          </div>
          
          {/* Stage Progress */}
          <div className="flex items-center gap-2">
            {stages.map((stage, index) => (
              <div key={stage.number} className="flex items-center">
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                    currentStage === stage.number
                      ? "bg-primary-100 text-primary-700 font-semibold"
                      : currentStage > stage.number
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-sm">
                    {stage.number}
                  </span>
                  <span>{stage.name}</span>
                </div>
                {index < stages.length - 1 && (
                  <div className="w-8 h-0.5 bg-gray-300 mx-2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {currentStage === 1 && (
          <JobInformationStage
            data={formData}
            onNext={handleNext}
            onCancel={handleCancel}
          />
        )}
        {currentStage === 2 && (
          <ApplicationDetailsStage
            data={formData}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        )}
        {currentStage === 3 && (
          <HiringPipelineStage
            data={formData}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        )}
        {currentStage === 4 && (
          <PublishJobStage
            data={formData as JobFormData}
            onPrevious={handlePrevious}
          />
        )}
      </div>
    </div>
  );
};

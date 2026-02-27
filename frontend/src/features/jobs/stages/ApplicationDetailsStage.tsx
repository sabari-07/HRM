import { useState } from "react";
import { JobFormData } from "../CreateJobPage";

interface Props {
  data: Partial<JobFormData>;
  onNext: (data: Partial<JobFormData>) => void;
  onPrevious: (data?: Partial<JobFormData>) => void;
}

export const ApplicationDetailsStage = ({ data, onNext, onPrevious }: Props) => {
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>(
    data.application_questions || []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ application_questions: selectedQuestions });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-2">Application Form</h2>
        <p className="text-gray-600 mb-6">
          Select the candidate information you want to collect through application portal.
        </p>

        {/* Default Questions */}
        <div className="mb-8">
          <h3 className="font-semibold mb-4">Default Questions</h3>
          <div className="space-y-3">
            {["First Name", "Last Name", "Email", "Phone", "Gender", "Resume"].map((field) => (
              <div key={field} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <input type="checkbox" checked disabled className="rounded" />
                <span className="text-gray-700">{field}</span>
                <span className="ml-auto text-xs text-gray-500">Required</span>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Sections - Placeholder */}
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Personal Information</h3>
            <p className="text-gray-500 text-sm">
              No questions added. Go to Setup → Hiring → Application Form to add questions.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Experience</h3>
            <p className="text-gray-500 text-sm">
              No questions added. Go to Setup → Hiring → Application Form to add questions.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">General</h3>
            <p className="text-gray-500 text-sm">
              No questions added. Go to Setup → Hiring → Application Form to add questions.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Additional Questions</h3>
            <p className="text-gray-500 text-sm">
              No questions added. Go to Setup → Hiring → Application Form to add questions.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => onPrevious()}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Previous
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          Next
        </button>
      </div>
    </form>
  );
};

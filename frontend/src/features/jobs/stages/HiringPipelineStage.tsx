import { useState } from "react";
import { X, Plus } from "lucide-react";
import { JobFormData } from "../CreateJobPage";

interface Props {
  data: Partial<JobFormData>;
  onNext: (data: Partial<JobFormData>) => void;
  onPrevious: () => void;
}

interface Pipeline {
  id: number;
  name: string;
  stages: string[];
}

export const HiringPipelineStage = ({ data, onNext, onPrevious }: Props) => {
  const [selectedPipeline, setSelectedPipeline] = useState(data.pipeline_id || 1);
  const [hiringTeam, setHiringTeam] = useState(data.hiring_team || []);
  const [showCreatePipeline, setShowCreatePipeline] = useState(false);
  
  // Pipeline creation state
  const [newPipelineName, setNewPipelineName] = useState("");
  const [screeningStages, setScreeningStages] = useState<string[]>([]);
  const [interviewStages, setInterviewStages] = useState<string[]>([]);
  const [editingScreening, setEditingScreening] = useState<number | null>(null);
  const [editingInterview, setEditingInterview] = useState<number | null>(null);
  const [newScreeningStage, setNewScreeningStage] = useState("");
  const [newInterviewStage, setNewInterviewStage] = useState("");

  const [pipelines, setPipelines] = useState<Pipeline[]>([
    {
      id: 1,
      name: "Default Hiring Pipeline",
      stages: ["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"],
    },
  ]);

  const currentPipeline = pipelines.find((p) => p.id === selectedPipeline) || pipelines[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ pipeline_id: selectedPipeline, hiring_team: hiringTeam });
  };

  const handleCreatePipeline = () => {
    if (!newPipelineName.trim()) {
      alert("Please enter a pipeline name");
      return;
    }

    const newPipeline: Pipeline = {
      id: pipelines.length + 1,
      name: newPipelineName,
      stages: [
        "Sourced",
        ...screeningStages,
        ...interviewStages,
        "Offered",
        "Hired",
        "Disqualified",
      ],
    };

    setPipelines([...pipelines, newPipeline]);
    setSelectedPipeline(newPipeline.id);
    setShowCreatePipeline(false);
    
    // Reset form
    setNewPipelineName("");
    setScreeningStages([]);
    setInterviewStages([]);
  };

  const addScreeningStage = () => {
    if (newScreeningStage.trim()) {
      setScreeningStages([...screeningStages, newScreeningStage.trim()]);
      setNewScreeningStage("");
    }
  };

  const addInterviewStage = () => {
    if (newInterviewStage.trim()) {
      setInterviewStages([...interviewStages, newInterviewStage.trim()]);
      setNewInterviewStage("");
    }
  };

  const removeScreeningStage = (index: number) => {
    setScreeningStages(screeningStages.filter((_, i) => i !== index));
  };

  const removeInterviewStage = (index: number) => {
    setInterviewStages(interviewStages.filter((_, i) => i !== index));
  };

  const updateScreeningStage = (index: number, value: string) => {
    const updated = [...screeningStages];
    updated[index] = value;
    setScreeningStages(updated);
    setEditingScreening(null);
  };

  const updateInterviewStage = (index: number, value: string) => {
    const updated = [...interviewStages];
    updated[index] = value;
    setInterviewStages(updated);
    setEditingInterview(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-6">Job Hiring Pipeline</h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Pipeline
          </label>
          <div className="flex gap-4">
            <select
              value={selectedPipeline}
              onChange={(e) => setSelectedPipeline(parseInt(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {pipelines.map((pipeline) => (
                <option key={pipeline.id} value={pipeline.id}>
                  {pipeline.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowCreatePipeline(true)}
              className="px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50"
            >
              Create New
            </button>
          </div>
        </div>

        {/* Pipeline Stages Display */}
        <div className="mb-8">
          <h3 className="font-semibold mb-4">Pipeline Stages</h3>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {currentPipeline.stages.map((stage, index) => (
              <div key={`${stage}-${index}`} className="flex items-center">
                <div className="px-4 py-2 bg-primary-100 text-primary-700 rounded-lg whitespace-nowrap">
                  {stage}
                </div>
                {index < currentPipeline.stages.length - 1 && (
                  <div className="w-8 h-0.5 bg-gray-300 mx-2" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Hiring Team */}
        <div>
          <h3 className="font-semibold mb-4">Hiring Team</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">User</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option value="">Select user</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <div className="flex gap-2">
                <select className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option value="">Select role</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="hiring_manager">Hiring Manager</option>
                  <option value="interviewer">Interviewer</option>
                </select>
                <button
                  type="button"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {hiringTeam.length === 0 && (
            <p className="text-gray-500 text-sm">No team members added yet.</p>
          )}
        </div>
      </div>

      {/* Create Pipeline Modal */}
      {showCreatePipeline && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Add Hiring Pipeline</h3>
              <button
                onClick={() => setShowCreatePipeline(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Pipeline Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pipeline Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newPipelineName}
                  onChange={(e) => setNewPipelineName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter pipeline name"
                />
              </div>

              {/* Fixed Stages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sourced</label>
                <input
                  type="text"
                  value="Sourced"
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                />
              </div>

              {/* Screening Stages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Screening Stages
                </label>
                <div className="space-y-2 mb-2">
                  {screeningStages.map((stage, index) => (
                    <div key={index} className="flex items-center gap-2">
                      {editingScreening === index ? (
                        <>
                          <input
                            type="text"
                            defaultValue={stage}
                            onBlur={(e) => updateScreeningStage(index, e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                updateScreeningStage(index, e.currentTarget.value);
                              }
                            }}
                            autoFocus
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingScreening(null)}
                            className="p-2 hover:bg-gray-100 rounded"
                          >
                            <X size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <input
                            type="text"
                            value={stage}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingScreening(index)}
                            className="px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeScreeningStage(index)}
                            className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newScreeningStage}
                    onChange={(e) => setNewScreeningStage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addScreeningStage();
                      }
                    }}
                    placeholder="Enter screening stage name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addScreeningStage}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Interview Stages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interview Stages
                </label>
                <div className="space-y-2 mb-2">
                  {interviewStages.map((stage, index) => (
                    <div key={index} className="flex items-center gap-2">
                      {editingInterview === index ? (
                        <>
                          <input
                            type="text"
                            defaultValue={stage}
                            onBlur={(e) => updateInterviewStage(index, e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                updateInterviewStage(index, e.currentTarget.value);
                              }
                            }}
                            autoFocus
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingInterview(null)}
                            className="p-2 hover:bg-gray-100 rounded"
                          >
                            <X size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <input
                            type="text"
                            value={stage}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingInterview(index)}
                            className="px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeInterviewStage(index)}
                            className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInterviewStage}
                    onChange={(e) => setNewInterviewStage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addInterviewStage();
                      }
                    }}
                    placeholder="Enter interview stage name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addInterviewStage}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Fixed Stages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Offered</label>
                <input
                  type="text"
                  value="Offered"
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hired</label>
                <input
                  type="text"
                  value="Hired"
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Disqualified
                </label>
                <input
                  type="text"
                  value="Disqualified"
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowCreatePipeline(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePipeline}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Create Pipeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={onPrevious}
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

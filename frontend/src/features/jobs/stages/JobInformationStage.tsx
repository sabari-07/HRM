import { useState } from "react";
import { Sparkles } from "lucide-react";
import { JobFormData } from "../CreateJobPage";

interface Props {
  data: Partial<JobFormData>;
  onNext: (data: Partial<JobFormData>) => void;
  onCancel: () => void;
}

export const JobInformationStage = ({ data, onNext, onCancel }: Props) => {
  const [formData, setFormData] = useState({
    posting_title: data.posting_title || "",
    job_title: data.job_title || "",
    department: data.department || "",
    number_of_vacancies: data.number_of_vacancies || 1,
    industry: data.industry || "",
    job_type: data.job_type || "full time",
    opening_date: data.opening_date || "",
    target_hire_date: data.target_hire_date || "",
    education: data.education || "",
    work_experience_level: data.work_experience_level || "",
    salary_min: data.salary_min || 0,
    salary_max: data.salary_max || 0,
    salary_type: data.salary_type || "monthly",
    currency: data.currency || "INR",
    skills: data.skills || [],
    work_mode: data.work_mode || "In Office",
    address: data.address || "",
    city: data.city || "",
    country: data.country || "",
    state_province: data.state_province || "",
    postal_code: data.postal_code || "",
    description: data.description || "",
    urgent: data.urgent || false,
  });

  const [showSkillsAI, setShowSkillsAI] = useState(false);
  const [showDescriptionAI, setShowDescriptionAI] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [isGeneratingSkills, setIsGeneratingSkills] = useState(false);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate mandatory fields
    if (!formData.posting_title || !formData.job_title || !formData.department || 
        !formData.industry || !formData.target_hire_date || formData.skills.length === 0 ||
        !formData.address || !formData.city || !formData.country || 
        !formData.state_province || !formData.postal_code) {
      alert("Please fill in all mandatory fields marked with *");
      return;
    }
    
    onNext(formData);
  };

  const addSkill = (skill: string) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((s) => s !== skill),
    });
  };

  const handleGenerateSkills = async () => {
    if (!formData.posting_title || !formData.job_title || !formData.department || !formData.industry) {
      alert("Please fill in Posting Title, Job Title, Department, and Industry first");
      return;
    }

    setIsGeneratingSkills(true);
    try {
      const response = await fetch("http://localhost:8000/api/v1/ai/generate-skills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`
        },
        body: JSON.stringify({
          posting_title: formData.posting_title,
          job_title: formData.job_title,
          department: formData.department,
          industry: formData.industry,
          education: formData.education
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate skills");
      }

      const data = await response.json();
      setFormData({ ...formData, skills: data.skills });
      setShowSkillsAI(false);
    } catch (error) {
      console.error("Error generating skills:", error);
      alert("Failed to generate skills. Please check your AWS Bedrock configuration.");
    } finally {
      setIsGeneratingSkills(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.posting_title || !formData.job_title || !formData.department || 
        !formData.industry || !formData.address || !formData.city || 
        !formData.country || !formData.state_province || !formData.postal_code) {
      alert("Please fill in all required fields (including complete address) first");
      return;
    }

    setIsGeneratingDescription(true);
    try {
      const response = await fetch("http://localhost:8000/api/v1/ai/generate-job-description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`
        },
        body: JSON.stringify({
          posting_title: formData.posting_title,
          job_title: formData.job_title,
          department: formData.department,
          industry: formData.industry,
          job_type: formData.job_type,
          work_mode: formData.work_mode,
          number_of_vacancies: formData.number_of_vacancies,
          work_experience_level: formData.work_experience_level,
          education: formData.education,
          address: formData.address,
          city: formData.city,
          state_province: formData.state_province,
          postal_code: formData.postal_code,
          country: formData.country,
          skills: formData.skills,
          salary_min: formData.salary_min,
          salary_max: formData.salary_max,
          salary_type: formData.salary_type,
          currency: formData.currency
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate job description");
      }

      const data = await response.json();
      setFormData({ ...formData, description: data.description });
      setShowDescriptionAI(false);
    } catch (error) {
      console.error("Error generating description:", error);
      alert("Failed to generate job description. Please check your AWS Bedrock configuration.");
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Job Opening Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-6">Job Opening Information</h2>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Posting Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.posting_title}
              onChange={(e) => setFormData({ ...formData, posting_title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Marketing Rockstar"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.job_title}
              onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Vacancies <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.number_of_vacancies}
              onChange={(e) =>
                setFormData({ ...formData, number_of_vacancies: parseInt(e.target.value) })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Industry <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Type <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.job_type}
              onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="full time">Full Time</option>
              <option value="part time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="temporary">Temporary</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Opening Date
            </label>
            <input
              type="date"
              value={formData.opening_date}
              onChange={(e) => setFormData({ ...formData, opening_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Hire Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.target_hire_date}
              onChange={(e) => setFormData({ ...formData, target_hire_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Education
            </label>
            <input
              type="text"
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Work Experience
            </label>
            <select
              value={formData.work_experience_level}
              onChange={(e) =>
                setFormData({ ...formData, work_experience_level: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Select experience level</option>
              <option value="entry level">Entry Level</option>
              <option value="medium level">Medium Level</option>
              <option value="senior level">Senior Level</option>
              <option value="executive">Executive</option>
              <option value="no experience">No Experience</option>
            </select>
          </div>
        </div>
      </div>

      {/* Salary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-6">Salary</h2>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Salary
            </label>
            <input
              type="number"
              value={formData.salary_min}
              onChange={(e) =>
                setFormData({ ...formData, salary_min: parseInt(e.target.value) })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Salary
            </label>
            <input
              type="number"
              value={formData.salary_max}
              onChange={(e) =>
                setFormData({ ...formData, salary_max: parseInt(e.target.value) })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Salary Type
            </label>
            <select
              value={formData.salary_type}
              onChange={(e) => setFormData({ ...formData, salary_type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="project based">Project Based</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
              <option value="AUD">AUD</option>
              <option value="CAD">CAD</option>
              <option value="SGD">SGD</option>
              <option value="AED">AED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            Skills <span className="text-red-500">*</span>
          </h2>
          <button
            type="button"
            onClick={handleGenerateSkills}
            disabled={isGeneratingSkills}
            className="flex items-center gap-2 px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles size={16} />
            {isGeneratingSkills ? "Generating..." : "Generate Skills"}
          </button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill(skillInput);
              }
            }}
            placeholder="Type a skill and press Enter"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 text-primary-700 rounded-full"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="hover:text-primary-900"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Address Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-6">Address Information</h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Work Mode <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-4">
            {["In Office", "Hybrid", "Remote"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFormData({ ...formData, work_mode: mode })}
                className={`px-4 py-3 border-2 rounded-lg font-medium ${
                  formData.work_mode === mode
                    ? "border-primary-600 bg-primary-50 text-primary-700"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State/Province <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.state_province}
              onChange={(e) => setFormData({ ...formData, state_province: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postal Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.postal_code}
              onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Job Description */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Job Description</h2>
          <button
            type="button"
            onClick={handleGenerateDescription}
            disabled={isGeneratingDescription}
            className="flex items-center gap-2 px-4 py-2 text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles size={16} />
            {isGeneratingDescription ? "Generating..." : "Generate Job Description"}
          </button>
        </div>

        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Enter job description..."
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancel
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

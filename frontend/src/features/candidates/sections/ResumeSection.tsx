import { useState } from "react";
import { Download, Printer, MoreVertical, RefreshCw } from "lucide-react";

interface Candidate {
  id: number;
  name: string;
  email: string;
  resume_url?: string;
  resume_score?: number;
}

interface Props {
  candidate: Candidate;
}

type SubTab = "resume" | "feedback" | "coverLetter";

export const ResumeSection = ({ candidate }: Props) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("resume");
  const [showMenu, setShowMenu] = useState(false);

  const handleDownload = () => {
    if (candidate.resume_url) {
      window.open(candidate.resume_url, "_blank");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRegenerateAnalysis = () => {
    console.log("Regenerating analysis...");
  };

  const handleDownloadReport = () => {
    console.log("Downloading report...");
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Sub-tabs */}
      <div className="flex gap-4 border-b border-gray-200 px-6 py-3">
        <button
          onClick={() => setActiveSubTab("resume")}
          className={`px-4 py-2 font-medium ${
            activeSubTab === "resume"
              ? "text-primary-600 border-b-2 border-primary-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Resume
        </button>
        <button
          onClick={() => setActiveSubTab("feedback")}
          className={`px-4 py-2 font-medium ${
            activeSubTab === "feedback"
              ? "text-primary-600 border-b-2 border-primary-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Feedback
        </button>
        <button
          onClick={() => setActiveSubTab("coverLetter")}
          className={`px-4 py-2 font-medium ${
            activeSubTab === "coverLetter"
              ? "text-primary-600 border-b-2 border-primary-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Cover Letter
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeSubTab === "resume" && (
          <div>
            {/* Toolbar */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Resume</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  className="p-2 hover:bg-gray-100 rounded"
                  title="Download"
                >
                  <Download size={18} />
                </button>
                <button
                  onClick={handlePrint}
                  className="p-2 hover:bg-gray-100 rounded"
                  title="Print"
                >
                  <Printer size={18} />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 hover:bg-gray-100 rounded"
                  >
                    <MoreVertical size={18} />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                      <button className="w-full text-left px-4 py-2 hover:bg-gray-50">
                        Two Page View
                      </button>
                      <button className="w-full text-left px-4 py-2 hover:bg-gray-50">
                        Annotations
                      </button>
                      <button className="w-full text-left px-4 py-2 hover:bg-gray-50">
                        Document Properties
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Resume Display */}
            {candidate.resume_url ? (
              <div className="border border-gray-300 rounded-lg p-4 min-h-[600px] bg-gray-50">
                <iframe
                  src={`http://localhost:8000${candidate.resume_url}`}
                  className="w-full h-[600px]"
                  title="Resume"
                />
              </div>
            ) : (
              <div className="border border-gray-300 rounded-lg p-8 text-center text-gray-500">
                No resume uploaded
              </div>
            )}
          </div>
        )}

        {activeSubTab === "feedback" && (
          <div>
            {/* Feedback Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-semibold text-lg">Resume Analysis</h3>
                <p className="text-sm text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleRegenerateAnalysis}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <RefreshCw size={16} />
                  Regenerate Analysis
                </button>
                <button
                  onClick={handleDownloadReport}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  <Download size={16} />
                  Download Report
                </button>
              </div>
            </div>

            {/* Overall Score */}
            <div className="mb-6 p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Overall Resume Score</h4>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold text-primary-700">
                  {candidate.resume_score || 0}%
                </span>
                <span className="text-sm text-gray-600 mb-2">
                  Based on job posting requirements
                </span>
              </div>
            </div>

            {/* Analysis Cards */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: "Skills Match", score: 85 },
                { label: "Experience Match", score: 78 },
                { label: "Certification", score: 90 },
                { label: "Education Fit", score: 95 },
                { label: "Grammar & Formatting", score: 88 },
                { label: "JD Keywords Matching", score: 82 },
                { label: "Comprehensiveness", score: 80 },
              ].map((item) => (
                <div key={item.label} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                    <span className="text-lg font-bold text-primary-600">{item.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Detailed Explanation */}
            <div className="space-y-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <h5 className="font-semibold mb-2">Detailed Explanation</h5>
                <p className="text-sm text-gray-700">
                  The candidate demonstrates strong alignment with the job requirements, particularly
                  in technical skills and educational background. The resume is well-structured and
                  professionally formatted.
                </p>
              </div>

              <div className="p-4 border border-gray-200 rounded-lg">
                <h5 className="font-semibold mb-2">Key Strengths</h5>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  <li>Relevant technical skills matching job requirements</li>
                  <li>Strong educational background</li>
                  <li>Professional certifications</li>
                  <li>Clear and concise formatting</li>
                </ul>
              </div>

              <div className="p-4 border border-gray-200 rounded-lg">
                <h5 className="font-semibold mb-2">Areas of Improvement</h5>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  <li>Could include more quantifiable achievements</li>
                  <li>Some job descriptions lack specific metrics</li>
                  <li>Consider adding more industry-specific keywords</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === "coverLetter" && (
          <div>
            <h3 className="font-semibold mb-4">Cover Letter</h3>
            <div className="border border-gray-300 rounded-lg p-6 min-h-[400px] bg-gray-50">
              <p className="text-gray-500 text-center">No cover letter provided</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

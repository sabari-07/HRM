import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Filter, Download, Plus, Edit, Eye, Columns3 } from "lucide-react";
import { apiClient } from "@/api/client";

interface Job {
  id: string | number;
  org_id: string | number;
  posting_title: string;
  job_title: string;
  department: string;
  job_type: string;
  status: string;
  target_hire_date: string;
  created_at: string;
  urgent: boolean;
  applications_count?: number;
}

export const JobsListPage = () => {
  const { orgSlug } = useParams();
  const navigate = useNavigate();
  const [orgId, setOrgId] = useState<string | number>("default");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [filters, setFilters] = useState({
    status: [] as string[],
    department: [] as string[],
    targetDateFrom: "",
    targetDateTo: "",
    createdDateFrom: "",
    createdDateTo: "",
  });

  // Column visibility
  const [visibleColumns, setVisibleColumns] = useState({
    postingTitle: true,
    jobTitle: true,
    applications: true,
    status: true,
    department: true,
    targetDate: true,
    createdAt: true,
    action: true,
  });

  useEffect(() => {
    fetchJobs();
  }, [orgSlug]);

  const fetchJobs = async () => {
    try {
      const orgsRes = await apiClient.get<Array<{ id: string | number; slug: string }>>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      
      // Use "default" as org_id for MongoDB
      const orgIdToUse = "default";
      setOrgId(orgIdToUse);
      
      const jobsRes = await apiClient.get<Job[]>("/jobs/", {
        params: { org_id: orgIdToUse },
      });
      setJobs(jobsRes.data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // TODO: Implement PDF export
    console.log("Exporting jobs to PDF...");
  };

  const handleCreateJob = () => {
    navigate(`/app/${orgSlug}/jobs/create`);
  };

  const handleEditJob = (jobId: string | number) => {
    navigate(`/app/${orgSlug}/jobs/${jobId}/edit`);
  };

  const handlePreviewJob = (jobId: string | number) => {
    navigate(`/app/${orgSlug}/jobs/${jobId}/preview`);
  };

  const applyFilters = () => {
    // TODO: Implement filtering logic
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      department: [],
      targetDateFrom: "",
      targetDateTo: "",
      createdDateFrom: "",
      createdDateTo: "",
    });
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Jobs</h1>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Download size={16} />
            Export
          </button>
          <button
            onClick={handleCreateJob}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus size={16} />
            Create Job
          </button>
        </div>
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
            <h2 className="text-xl font-bold mb-4">Filter Job Openings</h2>
            
            {/* Search */}
            <input
              type="text"
              placeholder="Search jobs..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            />

            {/* Status Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Status
              </label>
              <div className="ml-6 space-y-2">
                {["open", "draft", "on hold", "closed"].map((status) => (
                  <label key={status} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="capitalize">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Department Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Department
              </label>
            </div>

            {/* Target Date Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Target Date
              </label>
              <div className="ml-6 space-y-2">
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="From"
                />
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="To"
                />
              </div>
            </div>

            {/* Created Date Filter */}
            <div className="mb-4">
              <label className="flex items-center gap-2 mb-2 font-semibold">
                <input type="checkbox" className="rounded" />
                Created Date
              </label>
              <div className="ml-6 space-y-2">
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="From"
                />
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="To"
                />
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

      {/* Jobs Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {visibleColumns.postingTitle && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Posting Title
                </th>
              )}
              {visibleColumns.jobTitle && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Job Title
                </th>
              )}
              {visibleColumns.applications && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Applications
                </th>
              )}
              {visibleColumns.status && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Status
                </th>
              )}
              {visibleColumns.department && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Department
                </th>
              )}
              {visibleColumns.targetDate && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Target Date
                </th>
              )}
              {visibleColumns.createdAt && (
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Created At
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
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                  No jobs found. Create your first job opening!
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50">
                  {visibleColumns.postingTitle && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handlePreviewJob(job.id)}
                        className="text-primary-600 hover:underline font-medium"
                      >
                        {job.posting_title}
                      </button>
                    </td>
                  )}
                  {visibleColumns.jobTitle && (
                    <td className="px-6 py-4 text-gray-700">{job.job_title}</td>
                  )}
                  {visibleColumns.applications && (
                    <td className="px-6 py-4 text-gray-700">{job.applications_count || 0}</td>
                  )}
                  {visibleColumns.status && (
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          job.status === "open"
                            ? "bg-green-100 text-green-800"
                            : job.status === "draft"
                            ? "bg-gray-100 text-gray-800"
                            : job.status === "on hold"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                  )}
                  {visibleColumns.department && (
                    <td className="px-6 py-4 text-gray-700">{job.department}</td>
                  )}
                  {visibleColumns.targetDate && (
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(job.target_hire_date).toLocaleDateString()}
                    </td>
                  )}
                  {visibleColumns.createdAt && (
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(job.created_at).toLocaleDateString()}
                    </td>
                  )}
                  {visibleColumns.action && (
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditJob(job.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Edit"
                        >
                          <Edit size={16} className="text-gray-600" />
                        </button>
                        <button
                          onClick={() => handlePreviewJob(job.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Preview"
                        >
                          <Eye size={16} className="text-gray-600" />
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
    </div>
  );
};

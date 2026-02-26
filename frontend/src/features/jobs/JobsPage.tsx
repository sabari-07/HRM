import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiClient } from "@/api/client";

interface Job {
  id: number;
  org_id: number;
  posting_title: string;
  job_title: string;
  department: string;
  job_type: string;
  status: string;
}

export const JobsPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [postingTitle, setPostingTitle] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [jobType, setJobType] = useState("full time");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);
      const jobsRes = await apiClient.get<Job[]>("/jobs", {
        params: { org_id: org.id },
      });
      setJobs(jobsRes.data);
    };
    fetchJobs();
  }, [orgSlug]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    const res = await apiClient.post<Job>("/jobs", {
      org_id: orgId,
      posting_title: postingTitle,
      job_title: jobTitle,
      department,
      number_of_vacancies: 1,
      industry: "General",
      job_type: jobType,
      target_hire_date: new Date().toISOString(),
      work_mode: "In Office",
      address: `${city}, ${country}`,
      city,
      country,
      state_province: "",
      postal_code: postalCode,
      urgent: false,
    });
    setJobs((prev) => [res.data, ...prev]);
    setPostingTitle("");
    setJobTitle("");
    setDepartment("");
    setCity("");
    setCountry("");
    setPostalCode("");
  };

  return (
    <div>
      <h2>Jobs</h2>
      <form onSubmit={handleCreate} style={{ display: "grid", gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Posting title"
          value={postingTitle}
          onChange={(e) => setPostingTitle(e.target.value)}
          required
        />
        <input
          placeholder="Job title"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          required
        />
        <input
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          required
        />
        <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} required />
        <input
          placeholder="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          required
        />
        <input
          placeholder="Postal code"
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          required
        />
        <button type="submit">Create Job</button>
      </form>

      <table style={{ width: "100%", background: "white", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8 }}>Posting Title</th>
            <th style={{ textAlign: "left", padding: 8 }}>Job Title</th>
            <th style={{ textAlign: "left", padding: 8 }}>Department</th>
            <th style={{ textAlign: "left", padding: 8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td style={{ padding: 8 }}>{job.posting_title}</td>
              <td style={{ padding: 8 }}>{job.job_title}</td>
              <td style={{ padding: 8 }}>{job.department}</td>
              <td style={{ padding: 8 }}>{job.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};



import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiClient } from "@/api/client";

interface JobCards {
  jobs_posted: number;
  active_jobs: number;
  applications: number;
  jobs_filled: number;
}

export const ReportsPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [cards, setCards] = useState<JobCards | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);
      const res = await apiClient.get<{ cards: JobCards }>("/reports/jobs", {
        params: { org_id: org.id },
      });
      setCards(res.data.cards);
    };
    fetchReports();
  }, [orgSlug]);

  if (!orgId || !cards) return <div>Loading...</div>;

  return (
    <div>
      <h2>Reports</h2>
      <div style={{ display: "flex", gap: 16 }}>
        <ReportCard label="Jobs Posted" value={cards.jobs_posted} />
        <ReportCard label="Active Jobs" value={cards.active_jobs} />
        <ReportCard label="Applications" value={cards.applications} />
        <ReportCard label="Jobs Filled" value={cards.jobs_filled} />
      </div>
    </div>
  );
};

const ReportCard = ({ label, value }: { label: string; value: number }) => (
  <div
    style={{
      background: "white",
      padding: 16,
      borderRadius: 8,
      minWidth: 160,
      boxShadow: "0 1px 2px rgba(15,23,42,0.08)",
    }}
  >
    <div style={{ fontSize: 12, color: "#64748b" }}>{label}</div>
    <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
  </div>
);


import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiClient } from "@/api/client";

interface MetricComparison {
  current: number;
  previous: number;
  percentage_change: number;
}

interface DashboardSummary {
  active_jobs: MetricComparison;
  new_applications: MetricComparison;
  interviews_held: MetricComparison;
  offers_provided: MetricComparison;
  candidates_hired: MetricComparison;
}

export const DashboardPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);

      const summaryRes = await apiClient.get<DashboardSummary>("/dashboard/summary", {
        params: { org_id: "default" },
      });
      setSummary(summaryRes.data);
    };
    fetchData();
  }, [orgSlug]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard title="Active Jobs" metric={summary.active_jobs} />
          <MetricCard title="New Applications" metric={summary.new_applications} />
          <MetricCard title="Interviews Held" metric={summary.interviews_held} />
          <MetricCard title="Offers Provided" metric={summary.offers_provided} />
          <MetricCard title="Candidates Hired" metric={summary.candidates_hired} />
        </div>
      )}
    </div>
  );
};

const MetricCard = ({ title, metric }: { title: string; metric: MetricComparison }) => {
  const isPositive = metric.percentage_change >= 0;
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="text-sm font-medium text-gray-600 mb-2">{title}</div>
      <div className="text-3xl font-bold text-gray-900 mb-2">{metric.current}</div>
      <div className="flex items-center gap-1 text-sm">
        <span className={isPositive ? "text-green-600" : "text-red-600"}>
          {isPositive ? "↑" : "↓"} {Math.abs(metric.percentage_change).toFixed(1)}%
        </span>
        <span className="text-gray-500">vs last month</span>
      </div>
    </div>
  );
};



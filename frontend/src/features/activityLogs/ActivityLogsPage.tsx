import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiClient } from "@/api/client";

interface ActivityLog {
  id: number;
  action: string;
  author_id: number;
  log_type: string;
  details?: string | null;
  created_at: string;
}

export const ActivityLogsPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);
      const res = await apiClient.get<ActivityLog[]>("/activity-logs", {
        params: { org_id: org.id },
      });
      setLogs(res.data);
    };
    fetchLogs();
  }, [orgSlug]);

  if (!orgId) return <div>Loading...</div>;

  return (
    <div>
      <h2>Activity Logs</h2>
      <table style={{ width: "100%", background: "white", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8 }}>Action</th>
            <th style={{ textAlign: "left", padding: 8 }}>Type</th>
            <th style={{ textAlign: "left", padding: 8 }}>Details</th>
            <th style={{ textAlign: "left", padding: 8 }}>Created At</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td style={{ padding: 8 }}>{log.action}</td>
              <td style={{ padding: 8 }}>{log.log_type}</td>
              <td style={{ padding: 8 }}>{log.details}</td>
              <td style={{ padding: 8 }}>{new Date(log.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};


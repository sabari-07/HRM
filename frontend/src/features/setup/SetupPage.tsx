import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiClient } from "@/api/client";

interface NamedItem {
  id: number;
  org_id: number;
  name: string;
  description?: string | null;
}

interface CareerSettings {
  id?: number;
  org_id: number;
  site_banner_url?: string | null;
  title: string;
  description: string;
  primary_color: string;
}

export const SetupPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [jobTitles, setJobTitles] = useState<NamedItem[]>([]);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [careerSettings, setCareerSettings] = useState<CareerSettings | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);

      const [titlesRes, careerRes] = await Promise.all([
        apiClient.get<NamedItem[]>("/setup/job-titles", { params: { org_id: org.id } }),
        apiClient.get<CareerSettings | null>("/setup/career-page", { params: { org_id: org.id } }),
      ]);
      setJobTitles(titlesRes.data);
      if (careerRes.data) {
        setCareerSettings(careerRes.data);
      } else {
        setCareerSettings({
          org_id: org.id,
          title: "Careers",
          description: "",
          primary_color: "#0f172a",
        });
      }
    };
    fetchData();
  }, [orgSlug]);

  const handleAddJobTitle = async (e: FormEvent) => {
    e.preventDefault();
    if (!orgId || !newJobTitle) return;
    const res = await apiClient.post<NamedItem>("/setup/job-titles", {
      org_id: orgId,
      name: newJobTitle,
    });
    setJobTitles((prev) => [...prev, res.data]);
    setNewJobTitle("");
  };

  const handleSaveCareer = async (e: FormEvent) => {
    e.preventDefault();
    if (!careerSettings) return;
    const res = await apiClient.post<CareerSettings>("/setup/career-page", careerSettings);
    setCareerSettings(res.data);
  };

  if (!orgId || !careerSettings) return <div>Loading...</div>;

  return (
    <div>
      <h2>Setup</h2>

      <section style={{ marginBottom: 32 }}>
        <h3>Hiring – Job Titles</h3>
        <form onSubmit={handleAddJobTitle} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            placeholder="New job title"
            value={newJobTitle}
            onChange={(e) => setNewJobTitle(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
        <ul>
          {jobTitles.map((t) => (
            <li key={t.id}>{t.name}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Career Page</h3>
        <form
          onSubmit={handleSaveCareer}
          style={{ display: "grid", gap: 8, maxWidth: 480, marginTop: 8 }}
        >
          <label>
            Title
            <input
              value={careerSettings.title}
              onChange={(e) =>
                setCareerSettings((prev) => (prev ? { ...prev, title: e.target.value } : prev))
              }
            />
          </label>
          <label>
            Description
            <textarea
              value={careerSettings.description}
              onChange={(e) =>
                setCareerSettings((prev) =>
                  prev ? { ...prev, description: e.target.value } : prev,
                )
              }
            />
          </label>
          <label>
            Primary Color
            <input
              type="color"
              value={careerSettings.primary_color}
              onChange={(e) =>
                setCareerSettings((prev) =>
                  prev ? { ...prev, primary_color: e.target.value } : prev,
                )
              }
            />
          </label>
          <button type="submit">Save Settings</button>
        </form>
      </section>
    </div>
  );
};


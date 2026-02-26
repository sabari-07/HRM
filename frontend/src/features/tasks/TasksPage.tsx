import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Search, Filter } from "lucide-react";

import { apiClient } from "@/api/client";

interface Task {
  id: number;
  org_id: number;
  title: string;
  description?: string | null;
  status: "todo" | "in_progress" | "review" | "completed";
  priority: "low" | "medium" | "high";
  due_date?: string | null;
  created_at?: string;
}

export const TasksPage = () => {
  const { orgSlug } = useParams();
  const [orgId, setOrgId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<Task["status"]>("todo");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    const fetchOrgAndTasks = async () => {
      const orgsRes = await apiClient.get<{ id: number; slug: string }[]>("/orgs/my");
      const org = orgsRes.data.find((o) => o.slug === orgSlug) ?? orgsRes.data[0];
      if (!org) return;
      setOrgId(org.id);
      const tasksRes = await apiClient.get<Task[]>("/tasks", {
        params: { org_id: org.id },
      });
      setTasks(tasksRes.data);
      setFilteredTasks(tasksRes.data);
    };
    fetchOrgAndTasks();
  }, [orgSlug]);

  useEffect(() => {
    let filtered = tasks;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((task) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((task) => task.status === filterStatus);
    }

    // Filter by priority
    if (filterPriority !== "all") {
      filtered = filtered.filter((task) => task.priority === filterPriority);
    }

    setFilteredTasks(filtered);
  }, [searchQuery, filterStatus, filterPriority, tasks]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    const res = await apiClient.post<Task>("/tasks", {
      org_id: orgId,
      title,
      status,
      priority,
    });
    setTasks((prev) => [res.data, ...prev]);
    setTitle("");
    setStatus("todo");
    setPriority("medium");
    setShowCreateForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "todo":
        return { bg: "#f1f5f9", text: "#475569" };
      case "in_progress":
        return { bg: "#dbeafe", text: "#1e40af" };
      case "review":
        return { bg: "#fef3c7", text: "#92400e" };
      case "completed":
        return { bg: "#d1fae5", text: "#065f46" };
      default:
        return { bg: "#f1f5f9", text: "#475569" };
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return { bg: "#f0fdf4", text: "#166534" };
      case "medium":
        return { bg: "#fef3c7", text: "#92400e" };
      case "high":
        return { bg: "#fee2e2", text: "#991b1b" };
      default:
        return { bg: "#f1f5f9", text: "#475569" };
    }
  };

  return (
    <div style={{ maxWidth: 1400, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        marginBottom: "2rem"
      }}>
        <div>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            Tasks
          </h1>
          <p style={{ color: "#64748b" }}>
            Manage and track your team's tasks
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "0.5rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: 500
          }}
        >
          <Plus size={18} />
          Create Task
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div style={{ 
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "0.75rem",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem"
        }}>
          <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1rem" }}>
            Create New Task
          </h3>
          <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ 
                display: "block", 
                marginBottom: "0.5rem",
                fontSize: "0.875rem",
                fontWeight: 500
              }}>
                Task Title
              </label>
              <input
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                style={{ 
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem"
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 500
                }}>
                  Status
                </label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value as Task["status"])}
                  style={{ 
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem"
                  }}
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 500
                }}>
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Task["priority"])}
                  style={{ 
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem"
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => setShowCreateForm(false)}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "white",
                  color: "#64748b",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500
                }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#3b82f6",
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500
                }}
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filters */}
      <div style={{ 
        display: "flex", 
        gap: "1rem", 
        marginBottom: "1.5rem",
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <div style={{ 
          flex: 1, 
          minWidth: 300,
          position: "relative" 
        }}>
          <Search 
            size={18} 
            style={{ 
              position: "absolute", 
              left: 12, 
              top: "50%", 
              transform: "translateY(-50%)",
              color: "#94a3b8"
            }} 
          />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem 0.75rem 2.5rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem",
              backgroundColor: "white"
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Filter size={18} color="#64748b" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: "0.75rem 1rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem",
              backgroundColor: "white"
            }}
          >
            <option value="all">All Status</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{
              padding: "0.75rem 1rem",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.875rem",
              backgroundColor: "white"
            }}
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <p style={{ marginBottom: "1rem", color: "#64748b", fontSize: "0.875rem" }}>
        {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"} found
      </p>

      {/* Tasks Table */}
      <div style={{ 
        backgroundColor: "white", 
        borderRadius: "0.75rem",
        border: "1px solid #e2e8f0",
        overflow: "hidden"
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              <th style={{ 
                padding: "1rem", 
                textAlign: "left", 
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.05em"
              }}>
                Task Title
              </th>
              <th style={{ 
                padding: "1rem", 
                textAlign: "left", 
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                width: 150
              }}>
                Status
              </th>
              <th style={{ 
                padding: "1rem", 
                textAlign: "left", 
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                width: 150
              }}>
                Priority
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => {
              const statusColors = getStatusColor(task.status);
              const priorityColors = getPriorityColor(task.priority);
              
              return (
                <tr 
                  key={task.id}
                  style={{ 
                    borderBottom: "1px solid #e2e8f0",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <td style={{ padding: "1rem", fontSize: "0.875rem", fontWeight: 500 }}>
                    {task.title}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <span style={{
                      padding: "0.375rem 0.75rem",
                      backgroundColor: statusColors.bg,
                      color: statusColors.text,
                      borderRadius: "9999px",
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      textTransform: "capitalize",
                      display: "inline-block"
                    }}>
                      {task.status.replace("_", " ")}
                    </span>
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <span style={{
                      padding: "0.375rem 0.75rem",
                      backgroundColor: priorityColors.bg,
                      color: priorityColors.text,
                      borderRadius: "9999px",
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      textTransform: "capitalize",
                      display: "inline-block"
                    }}>
                      {task.priority}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <div style={{ 
            textAlign: "center", 
            padding: "3rem 2rem",
            color: "#64748b"
          }}>
            <p style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>
              No tasks found
            </p>
            <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>
              {searchQuery || filterStatus !== "all" || filterPriority !== "all"
                ? "Try adjusting your filters"
                : "Create your first task to get started"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};



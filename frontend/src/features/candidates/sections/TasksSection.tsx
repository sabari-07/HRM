import { useState } from "react";
import { Plus } from "lucide-react";

interface Props {
  candidateId: number;
}

export const TasksSection = ({ candidateId }: Props) => {
  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [statusFilter, setStatusFilter] = useState("All");

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 font-medium ${
              activeTab === "all"
                ? "text-primary-600 border-b-2 border-primary-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            All Tasks
          </button>
          <button
            onClick={() => setActiveTab("my")}
            className={`px-4 py-2 font-medium ${
              activeTab === "my"
                ? "text-primary-600 border-b-2 border-primary-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            My Tasks
          </button>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
          <Plus size={16} />
          Add Task
        </button>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 mb-6">
        {["All", "To-Do", "In Progress", "Review", "Completed"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1 rounded-lg text-sm ${
              statusFilter === status
                ? "bg-primary-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="text-center text-gray-500 py-8">
        No tasks found
      </div>
    </div>
  );
};

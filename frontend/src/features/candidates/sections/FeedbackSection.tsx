import { useState } from "react";

interface Props {
  candidateId: number;
}

export const FeedbackSection = ({ candidateId }: Props) => {
  const [thoughts, setThoughts] = useState("");
  const [rating, setRating] = useState("");

  const ratings = ["Very Poor", "Poor", "Average", "Good", "Very Good"];

  const handleSave = () => {
    console.log("Saving feedback...", { thoughts, rating });
  };

  const handleReset = () => {
    setThoughts("");
    setRating("");
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-6">Feedback</h3>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Thoughts
          </label>
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            rows={4}
            placeholder="Share your thoughts about this candidate..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Rating <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            {ratings.map((r) => (
              <button
                key={r}
                onClick={() => setRating(r)}
                className={`px-4 py-2 border rounded-lg ${
                  rating === r
                    ? "bg-primary-600 text-white border-primary-600"
                    : "border-gray-300 hover:border-primary-600"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Save
          </button>
        </div>

        {/* View Ratings */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="font-semibold mb-4">All Ratings</h4>
          <div className="text-center text-gray-500 py-4">
            No ratings yet
          </div>
        </div>
      </div>
    </div>
  );
};

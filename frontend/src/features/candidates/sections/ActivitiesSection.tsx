interface Props {
  candidateId: number;
}

export const ActivitiesSection = ({ candidateId }: Props) => {
  const activities = [
    { action: "Sourced", date: "2024-01-15", time: "10:30 AM" },
    { action: "Moved to Screening", date: "2024-01-16", time: "02:15 PM" },
    { action: "Moved to Interview", date: "2024-01-20", time: "11:00 AM" },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-6">Activities</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-0">
            <div className="w-2 h-2 bg-primary-600 rounded-full mt-2" />
            <div className="flex-1">
              <p className="font-medium text-gray-900">{activity.action}</p>
              <p className="text-sm text-gray-600">
                {activity.date} at {activity.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

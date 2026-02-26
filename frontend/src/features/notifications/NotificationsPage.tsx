import { useEffect, useState } from "react";

import { apiClient } from "@/api/client";

interface NotificationItem {
  id: number;
  type: string;
  payload?: string | null;
  created_at: string;
  read_at?: string | null;
}

export const NotificationsPage = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const res = await apiClient.get<NotificationItem[]>("/notifications");
      setItems(res.data);
    };
    fetchNotifications();
  }, []);

  return (
    <div>
      <h2>Notifications</h2>
      <ul>
        {items.map((n) => (
          <li key={n.id}>
            [{n.type}] {n.payload ?? ""} – {new Date(n.created_at).toLocaleString()}
          </li>
        ))}
      </ul>
    </div>
  );
};


import { NavigateFunction } from "react-router-dom";

import { apiClient } from "@/api/client";

interface Org {
  id: number;
  name: string;
  slug: string;
}

export const fetchMyOrganizationsAndRedirect = async (navigate: NavigateFunction) => {
  // Skip organization check and go directly to dashboard
  // Use a default slug for simplicity
  navigate(`/app/default/dashboard`, { replace: true });
};


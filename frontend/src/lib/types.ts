// Common types used across the application

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface Organization {
  id: string | number;
  name: string;
  slug: string;
  owner_user_id: string | number;
  created_at: string;
}

export interface Job {
  id: string | number;
  org_id: string | number;
  posting_title: string;
  job_title: string;
  department: string;
  number_of_vacancies: number;
  industry: string;
  job_type: string;
  target_hire_date: string;
  work_mode: string;
  city: string;
  country: string;
  status: 'draft' | 'open' | 'on_hold' | 'closed';
  created_at: string;
  urgent: boolean;
}

export interface Candidate {
  id: string | number;
  org_id: string | number;
  name: string;
  email: string;
  phone?: string;
  gender?: string;
  source?: string;
  resume_url?: string;
  resume_score?: number;
  created_at: string;
}

export interface Application {
  id: string | number;
  candidate_name: string;
  candidate_email: string;
  status: string;
  applied_at: string;
}

export interface Task {
  id: string | number;
  org_id: string | number;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  reminder_date?: string;
  assignee_id?: number;
  created_by_id: number;
  application_id?: number;
  notify_assignee_email: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardMetric {
  current: number;
  previous: number;
  percentage_change: number;
}

export interface DashboardSummary {
  active_jobs: DashboardMetric;
  new_applications: DashboardMetric;
  interviews_held: DashboardMetric;
  offers_provided: DashboardMetric;
  candidates_hired: DashboardMetric;
}

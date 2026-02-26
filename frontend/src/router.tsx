import { useRoutes, Navigate } from "react-router-dom";

import { LoginPage } from "./features/auth/LoginPage";
import { SignupPage } from "./features/auth/SignupPage";
import { ForgotPasswordPage } from "./features/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./features/auth/ResetPasswordPage";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { TasksPage } from "./features/tasks/TasksPage";
import { JobsListPage } from "./features/jobs/JobsListPage";
import { CreateJobPage } from "./features/jobs/CreateJobPage";
import { JobPreviewPage } from "./features/jobs/JobPreviewPage";
import { AddCandidatePage } from "./features/jobs/AddCandidatePage";
import { BulkImportPage } from "./features/jobs/BulkImportPage";
import { CandidatesListPage } from "./features/candidates/CandidatesListPage";
import { CandidatePreviewPage } from "./features/candidates/CandidatePreviewPage";
import { SetupPage } from "./features/setup/SetupPage";
import { CareerPage } from "./features/career/CareerPage";
import { CareerJobDetailPage } from "./features/career/CareerJobDetailPage";
import { ReportsPage } from "./features/reports/ReportsPage";
import { ActivityLogsPage } from "./features/activityLogs/ActivityLogsPage";
import { Layout } from "./shared/Layout";

export const AppRoutes = () => {
  const element = useRoutes([
    {
      path: "/login",
      element: <LoginPage />,
    },
    {
      path: "/signup",
      element: <SignupPage />,
    },
    {
      path: "/forgot-password",
      element: <ForgotPasswordPage />,
    },
    {
      path: "/reset-password",
      element: <ResetPasswordPage />,
    },
    {
      path: "/career",
      element: <CareerPage />,
    },
    {
      path: "/career/jobs/:jobId",
      element: <CareerJobDetailPage />,
    },
    {
      path: "/app/:orgSlug",
      element: <Layout />,
      children: [
        { index: true, element: <Navigate to="dashboard" replace /> },
        { path: "dashboard", element: <DashboardPage /> },
        { path: "tasks", element: <TasksPage /> },
        { path: "jobs", element: <JobsListPage /> },
        { path: "jobs/create", element: <CreateJobPage /> },
        { path: "jobs/:jobId/preview", element: <JobPreviewPage /> },
        { path: "jobs/:jobId/add-candidate", element: <AddCandidatePage /> },
        { path: "jobs/:jobId/bulk-import", element: <BulkImportPage /> },
        { path: "candidates", element: <CandidatesListPage /> },
        { path: "candidates/:candidateId", element: <CandidatePreviewPage /> },
        { path: "setup", element: <SetupPage /> },
        { path: "reports", element: <ReportsPage /> },
        { path: "activity-logs", element: <ActivityLogsPage /> },
      ],
    },
    {
      path: "*",
      element: <Navigate to="/login" replace />,
    },
  ]);

  return element;
};


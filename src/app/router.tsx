import { RegistrationPage } from "@/features/registration/Page";
import type { RouteObject } from "react-router";
import { createBrowserRouter } from "react-router";

import { AccountNotActivatedCard } from "@/app/AccountNotActivatedCard";
import { appPaths } from "@/app/paths";
import { AuthCardLoading } from "@/app/AuthCard";
import {
  deviceVerificationPath,
  passwordSetupFormPath,
  passwordSetupPath,
} from "@/features/browser-auth/api";
import { DeviceVerificationPage } from "@/features/browser-auth/DeviceVerificationPage";
import {
  loadDeviceVerification,
  loadPasswordSetupForm,
  loadPasswordSetupLink,
} from "@/features/browser-auth/loaders";
import {
  PasswordSetupLinkPage,
  PasswordSetupPage,
} from "@/features/browser-auth/PasswordSetupPage";
import { HomePage } from "@/app/HomePage";
import { LoginPage } from "@/app/LoginPage";
import { NotFoundPage } from "@/app/NotFoundPage";
import { RouteErrorPage } from "@/app/RouteErrorPage";
import { SessionGate } from "@/app/SessionGate";
import { AccountManagementPage } from "@/features/account-management/Page";
import { DirectoryPage } from "@/features/directory/Page";
import { InspectionsPage } from "@/features/inspections/Page";
import { InspectionTemplatesPage } from "@/features/inspections/TemplatesPage";
import { LedgerPage } from "@/features/ledger/Page";
import { OrgSkillsPage } from "@/features/org-skills/Page";
import { ShelfLifePage } from "@/features/shelf-life/Page";
import { StoreProfilesPage } from "@/features/store-profile/Page";
import { PermissionsPage } from "@/features/permissions/Page";
import { IntegrationsPage } from "@/features/integrations/Page";
import { WorkforcePage } from "@/features/workforce/Page";
import { WorkflowsPage } from "@/features/workflows/Page";

// 路由表独立导出：浏览器用 createBrowserRouter，测试用 createMemoryRouter 复用同一份定义
export const routes: RouteObject[] = [
  { path: "/", element: <HomePage />, errorElement: <RouteErrorPage /> },
  {
    path: passwordSetupPath,
    loader: loadPasswordSetupLink,
    element: <PasswordSetupLinkPage />,
    hydrateFallbackElement: <AuthCardLoading titleKey="passwordSetup.title" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: passwordSetupFormPath,
    loader: loadPasswordSetupForm,
    element: <PasswordSetupPage />,
    hydrateFallbackElement: <AuthCardLoading titleKey="passwordSetup.title" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: deviceVerificationPath,
    loader: loadDeviceVerification,
    element: <DeviceVerificationPage />,
    hydrateFallbackElement: <AuthCardLoading titleKey="login.title" />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: "/register",
    element: <RegistrationPage verifyPage={false} />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: "/register/verify",
    element: <RegistrationPage verifyPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: appPaths.accountNotActivated,
    element: <AccountNotActivatedCard />,
    errorElement: <RouteErrorPage />,
  },
  {
    element: <SessionGate />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "admin/:orgId/directory", element: <DirectoryPage /> },
      { path: "admin/:orgId/permissions", element: <PermissionsPage /> },
      { path: "admin/:orgId/workflows", element: <WorkflowsPage /> },
      {
        path: "admin/:orgId/workflows/:enterpriseKey",
        element: <WorkflowsPage />,
      },
      {
        path: "admin/:orgId/integrations/:enterpriseKey?",
        element: <IntegrationsPage />,
      },
      { path: "admin/:orgId/accounts", element: <AccountManagementPage /> },
      { path: "inspections", element: <InspectionsPage /> },
      { path: "inspections/templates", element: <InspectionTemplatesPage /> },
      { path: "store-profiles", element: <StoreProfilesPage /> },
      {
        path: appPaths.workforceSchedule,
        element: <WorkforcePage tab="schedule" />,
      },
      {
        path: appPaths.workforceAttendance,
        element: <WorkforcePage tab="attendance" />,
      },
      {
        path: appPaths.workforceApprovals,
        element: <WorkforcePage tab="approvals" />,
      },
      {
        path: appPaths.workforceMonthly,
        element: <WorkforcePage tab="monthly" />,
      },
      {
        path: appPaths.workforceEfficiency,
        element: <WorkforcePage tab="efficiency" />,
      },
      { path: appPaths.workforceSelf, element: <WorkforcePage tab="self" /> },
      { path: "ledger", element: <LedgerPage /> },
      { path: "shelf-life", element: <ShelfLifePage /> },
      { path: "org-skills", element: <OrgSkillsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
    errorElement: <RouteErrorPage />,
  },
];

export const router = createBrowserRouter(routes);

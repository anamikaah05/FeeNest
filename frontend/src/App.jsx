import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

// Guards
import ProtectedRoute from '@/components/guards/ProtectedRoute';

// Public Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// Platform Admin Pages
import PlatformDashboard from '@/pages/platform-admin/PlatformDashboard';
import OrganizationListPage from '@/pages/platform-admin/OrganizationListPage';
import OrganizationCreatePage from '@/pages/platform-admin/OrganizationCreatePage';
import OrganizationDetailPage from '@/pages/platform-admin/OrganizationDetailPage';

// Organization Admin Pages
import OrgDashboard from '@/pages/org-admin/OrgDashboard';
import BranchListPage from '@/pages/org-admin/BranchListPage';
import UserListPage from '@/pages/org-admin/UserListPage';
import UserCreatePage from '@/pages/org-admin/UserCreatePage';
import UserDetailPage from '@/pages/org-admin/UserDetailPage';
import MemberListPage from '@/pages/org-admin/MemberListPage';
import MemberCreatePage from '@/pages/org-admin/MemberCreatePage';
import MemberDetailPage from '@/pages/org-admin/MemberDetailPage';
import GroupListPage from '@/pages/org-admin/GroupListPage';
import GroupDetailPage from '@/pages/org-admin/GroupDetailPage';

// Finance Staff Page
import FinanceDashboard from '@/pages/finance-staff/FinanceDashboard';

// Staff Page
import StaffDashboard from '@/pages/staff/StaffDashboard';

// Student / Member Page
import MemberPortal from '@/pages/member/MemberPortal';

export default function App() {
  const { initializeAuth } = useAuth();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />

        {/* Platform Administrator Routes */}
        <Route
          path={ROUTES.PLATFORM_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={[ROLES.PLATFORM_ADMIN]}>
              <PlatformDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PLATFORM_ORGS}
          element={
            <ProtectedRoute allowedRoles={[ROLES.PLATFORM_ADMIN]}>
              <OrganizationListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PLATFORM_ORGS_NEW}
          element={
            <ProtectedRoute allowedRoles={[ROLES.PLATFORM_ADMIN]}>
              <OrganizationCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PLATFORM_ORG_DETAIL}
          element={
            <ProtectedRoute allowedRoles={[ROLES.PLATFORM_ADMIN]}>
              <OrganizationDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Organization Administrator Routes */}
        <Route
          path={ROUTES.ORG_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <OrgDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_BRANCHES}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <BranchListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_USERS}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <UserListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_USERS_NEW}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <UserCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_USER_DETAIL}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <UserDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_MEMBERS}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN, ROLES.STAFF]}>
              <MemberListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_MEMBERS_NEW}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN, ROLES.STAFF]}>
              <MemberCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_MEMBER_DETAIL}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN, ROLES.STAFF]}>
              <MemberDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_GROUPS}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <GroupListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ORG_GROUP_DETAIL}
          element={
            <ProtectedRoute allowedRoles={[ROLES.ORG_ADMIN]}>
              <GroupDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Finance Staff Routes */}
        <Route
          path={ROUTES.FINANCE_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={[ROLES.FINANCE_STAFF, ROLES.ORG_ADMIN]}>
              <FinanceDashboard />
            </ProtectedRoute>
          }
        />

        {/* Staff / Coordinator Routes */}
        <Route
          path={ROUTES.STAFF_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Student / Member Routes */}
        <Route
          path={ROUTES.MEMBER_PORTAL}
          element={
            <ProtectedRoute allowedRoles={[ROLES.MEMBER]}>
              <MemberPortal />
            </ProtectedRoute>
          }
        />

        {/* Catch-all Fallback */}
        <Route path="*" element={<NotFoundFallback />} />
      </Routes>
    </BrowserRouter>
  );
}

function NotFoundFallback() {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user?.role) {
    const roleDashboards = {
      platform_admin: ROUTES.PLATFORM_DASHBOARD,
      org_admin: ROUTES.ORG_DASHBOARD,
      finance_staff: ROUTES.FINANCE_DASHBOARD,
      staff: ROUTES.STAFF_DASHBOARD,
      member: ROUTES.MEMBER_PORTAL,
    };
    return <Navigate to={roleDashboards[user.role] || ROUTES.LOGIN} replace />;
  }
  return <Navigate to={ROUTES.LOGIN} replace />;
}

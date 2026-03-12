import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext, useEffect } from 'react';

// Pages
import StudentLogin from './pages/StudentLogin';
import StudentSignup from './pages/StudentSignup';
import AdminLogin from './pages/AdminLogin';
import StudentDashboard from './pages/StudentDashboard';
import StudentComplaints from './pages/StudentComplaints';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminStatistics from './pages/AdminStatistics';
import ForgotPassword from './pages/ForgotPassword';

// Department Pages

import AcademicAdminDashboard from './pages/AcademicAdminDashboard';
import InfrastructureAdminDashboard from './pages/InfrastructureAdminDashboard';
import TransportAdminDashboard from './pages/TransportAdminDashboard';
import HostelAdminDashboard from './pages/HostelAdminDashboard';
import DisciplineAdminDashboard from './pages/DisciplineAdminDashboard';
import DepartmentComplaints from './pages/DepartmentComplaints';

// Simple Route Guard Placeholder
const ADMIN_ROLES = ['admin', 'faculty', 'staff', 'Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin', 'Others'];

const ProtectedRoute = ({ children, roleRequired }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  // Determine redirect target
  const isAdminRoute = Array.isArray(roleRequired)
    ? roleRequired.some(r => ADMIN_ROLES.includes(r))
    : ADMIN_ROLES.includes(roleRequired);
  if (!user) return <Navigate to={isAdminRoute ? '/admin' : '/login'} replace />;

  // Role check: support array or string
  if (roleRequired) {
    const allowedRoles = Array.isArray(roleRequired) ? roleRequired : [roleRequired];
    if (!allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  useEffect(() => {
    const isDark = localStorage.getItem('erp_dark_mode') === 'true';
    if (isDark) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/student-signup" element={<StudentSignup />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Routes */}
          <Route path="/student-dashboard" element={
            <ProtectedRoute roleRequired="student">
              <StudentDashboard />
            </ProtectedRoute>
          } />

          <Route path="/student-complaints" element={
            <ProtectedRoute roleRequired="student">
              <StudentComplaints />
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />

          {/* Admin Dashboard */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roleRequired="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/admin/users" element={
            <ProtectedRoute roleRequired="admin">
              <AdminUserManagement />
            </ProtectedRoute>
          } />

          <Route path="/admin/statistics" element={
            <ProtectedRoute roleRequired={['admin', 'Academic Admin', 'Infrastructure Admin', 'Hostel Admin', 'Transport Admin', 'Discipline Admin']}>
              <AdminStatistics />
            </ProtectedRoute>
          } />

          {/* Department Dashboards */}
          <Route path="/academic-dashboard" element={
            <ProtectedRoute roleRequired="Academic Admin">
              <AcademicAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/academic-complaints" element={
            <ProtectedRoute roleRequired="Academic Admin">
              <DepartmentComplaints />
            </ProtectedRoute>
          } />

          <Route path="/infrastructure-dashboard" element={
            <ProtectedRoute roleRequired="Infrastructure Admin">
              <InfrastructureAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/infrastructure-complaints" element={
            <ProtectedRoute roleRequired="Infrastructure Admin">
              <DepartmentComplaints />
            </ProtectedRoute>
          } />

          <Route path="/transport-dashboard" element={
            <ProtectedRoute roleRequired="Transport Admin">
              <TransportAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/transport-complaints" element={
            <ProtectedRoute roleRequired="Transport Admin">
              <DepartmentComplaints />
            </ProtectedRoute>
          } />

          <Route path="/hostel-dashboard" element={
            <ProtectedRoute roleRequired="Hostel Admin">
              <HostelAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/hostel-complaints" element={
            <ProtectedRoute roleRequired="Hostel Admin">
              <DepartmentComplaints />
            </ProtectedRoute>
          } />

          <Route path="/discipline-dashboard" element={
            <ProtectedRoute roleRequired="Discipline Admin">
              <DisciplineAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/discipline-complaints" element={
            <ProtectedRoute roleRequired="Discipline Admin">
              <DepartmentComplaints />
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

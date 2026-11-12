import { createElement } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EnrollmentManagement from "./pages/EnrollmentManagement";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CourseManagement from "./pages/CourseManagement";
import AdminComingSoon from "./pages/AdminComingSoon";
import ModuleManagement from "./pages/ModuleManagement";
import LessonManagement from "./pages/LessonManagement";
import StudentManagement from "./pages/StudentManagement";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import LearningCourse from "./pages/LearningCourse";
import ThemeToggle from "./components/ThemeToggle";
import ThemeProvider from "./context/ThemeProvider";

function App() {
  return createElement(
    ThemeProvider,
    null,
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public pages */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student-only pages */}
            <Route element={<ProtectedRoute allowedRole="student" />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route
                path="/student/courses/:courseId"
                element={createElement(LearningCourse)}
              />
            </Route>

            {/* Admin-only pages with shared layout */}
            <Route element={<ProtectedRoute allowedRole="admin" />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="courses" element={<CourseManagement />} />
                <Route path="modules" element={<ModuleManagement />} />
                <Route path="lessons" element={<LessonManagement />} />
                <Route path="students" element={<StudentManagement />} />
                <Route path="enrollments" element={<EnrollmentManagement />} />
              </Route>
            </Route>

            {/* Unknown URLs */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          {createElement(ThemeToggle)}
        </BrowserRouter>
      </AuthProvider>
  );
}

export default App;

import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { RequireAdmin, RequireAuth } from "./components/RouteGuards";
import PublicLayout from "./components/site/PublicLayout";
import RouteMeta from "./components/site/RouteMeta";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { ContactHelp, PrivacyPolicy, TermsOfService } from "./pages/Legal";
import Dashboard from "./pages/Dashboard";
import Experiments from "./pages/Experiments";
import ExperimentDetail from "./pages/ExperimentDetail";
import Lab from "./pages/Lab";
import Workspace from "./pages/Workspace";
import Playground from "./pages/Playground";
import MyProgress from "./pages/MyProgress";
import History from "./pages/History";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import AdminExperiments from "./pages/AdminExperiments";
import AdminExperimentForm from "./pages/AdminExperimentForm";
import AdminCategories from "./pages/AdminCategories";

export default function App() {
  return (
    <>
      <RouteMeta />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/contact" element={<ContactHelp />} />
        </Route>

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/experiments" element={<Experiments />} />
          <Route path="/experiments/:slug" element={<ExperimentDetail />} />
          <Route path="/experiments/:slug/workspace" element={<Workspace />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/progress" element={<MyProgress />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
          <Route path="/admin/experiments" element={<RequireAdmin><AdminExperiments /></RequireAdmin>} />
          <Route path="/admin/experiments/:id" element={<RequireAdmin><AdminExperimentForm /></RequireAdmin>} />
          <Route path="/admin/categories" element={<RequireAdmin><AdminCategories /></RequireAdmin>} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}

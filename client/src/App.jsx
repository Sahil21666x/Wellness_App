import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashBoard from "./pages/DashBoard";
import AddSessionForm from "./components/main/AddSessionForm";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashBoard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-session"
        element={
          <ProtectedRoute>
            <AddSessionForm />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

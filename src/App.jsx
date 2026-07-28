import { Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatbotWidget from "./components/ChatbotWidget";
import { useAuth } from "./context/AuthContext";
import Appointments from "./pages/Appointments";
import Beds from "./pages/Beds";
import Dashboard from "./pages/Dashboard";
import Doctors from "./pages/Doctors";
import Emergency from "./pages/Emergency";
import Login from "./pages/Login";
import MedicalRecords from "./pages/MedicalRecords";
import Nurses from "./pages/Nurses";
import Patients from "./pages/Patients";
import Register from "./pages/Register";

const AppLayout = ({ children }) => (
  <div className="min-h-screen">
    <Navbar />
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    <ChatbotWidget />
  </div>
);

const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctors"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Doctors />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/beds"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Beds />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/nurses"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Nurses />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Appointments />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/records"
        element={
          <ProtectedRoute>
            <AppLayout>
              <MedicalRecords />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients"
        element={
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <AppLayout>
              <Patients />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/emergency"
        element={
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <AppLayout>
              <Emergency />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;

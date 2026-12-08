
import React, { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

// Lazy loading Doctor Panel
const DoctorPanel = lazy(
  () => import("./pages/DoctorPanel")
);

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>

        <NavBar />

        <Routes>

          {/* Login Page */}
          <Route path="/" element={<LoginPage />} />

          {/* Patient Routes */}
          <Route element={<ProtectedRoute allowedRole="patient" />}>
            <Route
              path="/book"
              element={<BookAppointmentPage />}
            />

            <Route
              path="/my-appointments"
              element={<MyAppointmentsPage />}
            />
          </Route>

          {/* Doctor Route */}
          <Route element={<ProtectedRoute allowedRole="doctor" />}>
            <Route
              path="/doctor"
              element={
                <Suspense fallback={<h2>Loading Doctor Panel...</h2>}>
                  <DoctorPanel />
                </Suspense>
              }
            />
          </Route>

          {/* Unknown Routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

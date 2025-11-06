import "./App.css";
import Home from "./pages/Home";
import CRM from "./pages/CRM";
import Deals from "./pages/Deals";
import Leads from "./pages/Leads";
import Dashboard from "./Dashboard";
import Lookup from "./pages/Lookup";
import DealsList from "./pages/DealsList";
import RegistrationPage from "./Login&Registration/RegistrationPage";
import Login from "./Login&Registration/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import { checkSession } from "./store/slices/authSlice";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "./store";
import { useAppDispatch } from "./store/hooks";
import { useEffect } from "react";
import { Box, CircularProgress } from "@mui/material";

// ✅ Public Route Wrapper
const PublicRoute = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return !isAuthenticated ? <Outlet /> : <Navigate to="/dashboard" />;
};

// ✅ Private Route Wrapper
const PrivateRoute = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

function App() {
  const dispatch = useAppDispatch();
  const { sessionLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    console.log("App.tsx: useEffect is running, dispatching checkSession...");
    dispatch(checkSession());
  }, [dispatch]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<Navigate to="/register" />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Private / Protected Routes */}
      <Route element={<PrivateRoute />}>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        >
          {/* Nested Routes inside Dashboard */}
          <Route index element={<Home />} />
          <Route path="crm" element={<CRM />} />
          <Route path="deals" element={<Deals />} />
          <Route path="deals/:dealId" element={<DealsList />} />
          <Route path="leads" element={<Leads />} />
          <Route path="lookups" element={<Lookup />} />
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;

import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import ProtectedRoute from "./Components/ProtectedRoute";
import { AuthProvider } from "./Context/AuthContext";

import Home from "./Pages/user/Home/Home";
import Login from "./Pages/user/Login/Login";
import Register from "./Pages/user/Register/Register";
import CameraList from "./Pages/user/CameraList/CameraList";
import CameraDetails from "./Pages/user/CameraDetails/CameraDetails";
import BookCamera from "./Pages/user/MyBookings/BookCamera";
import MyBooking from "./Pages/user/MyBookings/MyBooking";

import AdminDashboard from "./Pages/admin/AdminDashboard/AdminDashboard";
import AdminOverview from "./Pages/admin/AdminDashboard/AdminOverview";
import AdminCamera from "./Pages/admin/AdminDashboard/AdminCamera";
import AdminBookings from "./Pages/admin/AdminDashboard/AdminBookings";

function AppWrapper() {
  const location = useLocation();

  const hideNavbarPrefixes = [
    "/admin-dashboard",
    "/admin",
    "/login",
    "/register",
  ];

  const shouldHideNavbar = hideNavbarPrefixes.some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  return (
    <>
      {!shouldHideNavbar && <Navbar />}

      <Routes>
        {/* User routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cameras" element={<CameraList />} />
        <Route path="/camera/:id" element={<CameraDetails />} />
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute>
              <BookCamera />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mybooking"
          element={
            <ProtectedRoute>
              <MyBooking />
            </ProtectedRoute>
          }
        />

        {/* Redirect legacy /admin-login URL to unified /login */}
        <Route path="/admin-login" element={<Navigate to="/login" replace />} />

        {/* Admin routes with persistent sidebar layout */}
        <Route
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        >
          <Route path="/admin-dashboard" element={<AdminOverview />} />
          <Route path="/admin/camera" element={<AdminCamera />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppWrapper />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

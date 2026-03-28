import React from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";

import Home from "./Pages/user/Home/Home";
import Login from "./Pages/user/Login/Login";
import Register from "./Pages/user/Register/Register";
import CameraList from "./Pages/user/CameraList/CameraList";
import CameraDetails from "./Pages/user/CameraDetails/CameraDetails";
import BookCamera from "./Pages/user/MyBookings/BookCamera";
import MyBooking from "./Pages/user/MyBookings/MyBooking";

import AdminLogin from "./Pages/admin/AdminLogin/AdminLogin";
import AdminDashboard from "./Pages/admin/AdminDashboard/AdminDashboard";
import AdminCamera from "./Pages/admin/AdminDashboard/AdminCamera";

function AppWrapper() {
  const location = useLocation();

  // Routes where navbar should be hidden (all admin pages)
  const adminRoutes = [
    "/admin-login",
    "/admin-dashboard",
    "/admin/camera",
    "/login",
    "/register"
  ];

  return (
    <>
      {/* Render Navbar only on user pages */}
      {!adminRoutes.includes(location.pathname) && <Navbar />}

      <Routes>
        {/* User routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cameras" element={<CameraList />} />
        <Route path="/camera/:id" element={<CameraDetails />} />
        <Route path="/book/:id" element={<BookCamera />} />
        <Route path="/mybooking" element={<MyBooking />} />

        {/* Admin routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin/camera" element={<AdminCamera />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  );
}

export default App;
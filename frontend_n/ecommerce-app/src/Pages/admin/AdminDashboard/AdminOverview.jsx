import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Box, CircularProgress } from "@mui/material";
import api from "../../../api/axios";

function AdminOverview() {
  const [cameras, setCameras] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.get("/cameras"), api.get("/bookings/allbookings")])
      .then(([camRes, bookRes]) => {
        if (active) {
          setCameras(camRes.data);
          setBookings(bookRes.data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load dashboard data.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const activeCount = bookings.filter((b) => b.status === "active").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const revenue = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const recentBookings = bookings.slice(0, 6);

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <div className="dashboard-cards">
        <Link to="/admin/camera" className="card card-link">
          <h3>Total Cameras</h3>
          <p>{cameras.length}</p>
        </Link>

        <Link to="/admin/bookings" className="card card-link">
          <h3>Total Bookings</h3>
          <p>{bookings.length}</p>
        </Link>

        <Link to="/admin/bookings?status=active" className="card card-link">
          <h3>Active Rentals</h3>
          <p>{activeCount}</p>
        </Link>

        <Link to="/admin/bookings?status=completed" className="card card-link">
          <h3>Completed</h3>
          <p>{completedCount}</p>
        </Link>

        <Link to="/admin/bookings" className="card card-link">
          <h3>Revenue</h3>
          <p>₹{revenue.toLocaleString("en-IN")}</p>
        </Link>
      </div>

      <div className="admin-section-card">
        <div className="admin-section-header">
          <h2>Recent Bookings</h2>
          <Link
            to="/admin/bookings"
            style={{ color: "#2563eb", fontWeight: 600, fontSize: 14 }}
          >
            View All Bookings →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p style={{ color: "#64748b", margin: 0 }}>No bookings recorded yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Camera</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.userId?.name || "Unknown User"}</td>
                    <td>{b.cameraId?.name || "Deleted Camera"}</td>
                    <td>{new Date(b.startDateTime).toLocaleString("en-IN")}</td>
                    <td>{new Date(b.endDateTime).toLocaleString("en-IN")}</td>
                    <td>
                      <strong>₹{b.totalPrice}</strong>
                    </td>
                    <td>
                      <span className={`status-pill ${b.status}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOverview;

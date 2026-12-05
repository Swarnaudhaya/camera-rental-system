import React, { useEffect, useState, useCallback } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import api from "../../../api/axios";
import "./MyBooking.css";

function MyBooking() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search") || "";

  useEffect(() => {
    if (location.state?.bookingSuccess) {
      setFeedback(location.state.bookingSuccess);
    }
  }, [location.state]);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/bookings/mybooking");
      setBookings(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!confirmTarget) return;
    const bookingId = confirmTarget._id;
    setConfirmTarget(null);
    setCancellingId(bookingId);
    setError("");
    setFeedback("");

    try {
      const res = await api.put(`/bookings/cancel/${bookingId}`);
      setFeedback(res.data.message || "Booking cancelled successfully.");
      await fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Cancellation failed.");
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    const matchSearch =
      !search.trim() ||
      b.cameraId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.cameraId?.brand?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const formatDT = (dt) =>
    new Date(dt).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const statusBadge = (status) => {
    const map = {
      active: { cls: "badge-active", label: "Active" },
      completed: { cls: "badge-completed", label: "Completed" },
      cancelled: { cls: "badge-cancelled", label: "Cancelled" },
    };
    return map[status] || map.active;
  };

  return (
    <div className="mybooking-page">
      <div className="mybooking-container">
        <h2>My Bookings</h2>

        {feedback && (
          <Alert
            severity="success"
            onClose={() => setFeedback("")}
            sx={{ maxWidth: 600, mx: "auto", mb: 2 }}
          >
            {feedback}
          </Alert>
        )}

        {error && (
          <Alert
            severity="error"
            onClose={() => setError("")}
            sx={{ maxWidth: 600, mx: "auto", mb: 2 }}
          >
            {error}
          </Alert>
        )}

        <div className="booking-status-tabs">
          {["all", "active", "completed", "cancelled"].map((st) => (
            <button
              key={st}
              type="button"
              className={`status-tab ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
            <CircularProgress sx={{ color: "#ff7a00" }} />
          </Box>
        ) : bookings.length === 0 ? (
          <Box sx={{ py: 6, color: "#cbd5e1" }}>
            <p>You have no bookings yet.</p>
            <Button
              component={Link}
              to="/cameras"
              variant="contained"
              sx={{ mt: 2, bgcolor: "#ff7a00", "&:hover": { bgcolor: "#e56700" } }}
            >
              Browse Cameras
            </Button>
          </Box>
        ) : filteredBookings.length === 0 ? (
          <p>No matching bookings found.</p>
        ) : (
          <div className="bookings-grid">
            {filteredBookings.map((b) => {
              const badge = statusBadge(b.status);
              const hasStarted = new Date() >= new Date(b.startDateTime);
              return (
                <div className="booking-card" key={b._id}>
                  <span className={`badge ${badge.cls}`}>{badge.label}</span>

                  <img
                    src={b.cameraId?.image || "/images/image1.jpg"}
                    alt={b.cameraId?.name || "camera"}
                  />

                  <div className="booking-card-details">
                    <h3>{b.cameraId?.name || "Unknown Camera"}</h3>
                    <p>
                      <span className="label">Brand:</span>{" "}
                      {b.cameraId?.brand || "—"}
                    </p>
                    {b.quantity > 1 && (
                      <p>
                        <span className="label">Units:</span> {b.quantity}
                      </p>
                    )}
                    <p>
                      <span className="label">From:</span>{" "}
                      {formatDT(b.startDateTime)}
                    </p>
                    <p>
                      <span className="label">To:</span>{" "}
                      {formatDT(b.endDateTime)}
                    </p>
                    <p>
                      <span className="label">Duration:</span> {b.totalHours} hour
                      {b.totalHours !== 1 ? "s" : ""}
                    </p>
                    {b.notes && (
                      <p>
                        <span className="label">Notes:</span> {b.notes}
                      </p>
                    )}
                    <p className="price">₹{b.totalPrice}</p>
                    {b.securityDeposit > 0 && (
                      <p className="deposit-note">
                        + ₹{b.securityDeposit} refundable deposit
                      </p>
                    )}

                    {b.status === "active" && hasStarted && (
                      <p className="rental-started-note">
                        Rental in progress (contact support to modify)
                      </p>
                    )}

                    {b.status === "active" && !hasStarted && (
                      <button
                        className="cancel-btn"
                        onClick={() => setConfirmTarget(b)}
                        disabled={cancellingId === b._id}
                      >
                        {cancellingId === b._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel confirmation dialog */}
      <Dialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
      >
        <DialogTitle>Cancel Booking?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to cancel your booking for{" "}
            <strong>{confirmTarget?.cameraId?.name || "this camera"}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmTarget(null)}>Keep Booking</Button>
          <Button
            onClick={handleConfirmCancel}
            color="error"
            variant="contained"
          >
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default MyBooking;

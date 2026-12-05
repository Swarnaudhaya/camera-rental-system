import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import NotesIcon from "@mui/icons-material/Notes";
import api from "../../../api/axios";

function AdminBookings() {
  const location = useLocation();
  const initialStatus = new URLSearchParams(location.search).get("status") || "all";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [updatingId, setUpdatingId] = useState(null);

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuBooking, setMenuBooking] = useState(null);
  const [viewBooking, setViewBooking] = useState(null);

  useEffect(() => {
    const paramStatus = new URLSearchParams(location.search).get("status") || "all";
    setStatusFilter(paramStatus);
  }, [location.search]);

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/bookings/allbookings");
      setBookings(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleOpenMenu = (event, booking) => {
    setMenuAnchor(event.currentTarget);
    setMenuBooking(booking);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
    setMenuBooking(null);
  };

  const handleView = () => {
    setViewBooking(menuBooking);
    handleCloseMenu();
  };

  const updateStatus = async (bookingId, status) => {
    handleCloseMenu();
    setUpdatingId(bookingId);
    setError("");
    setFeedback("");
    try {
      const res = await api.put(`/bookings/admin/status/${bookingId}`, { status });
      setFeedback(res.data.message);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? res.data.booking : b))
      );
      if (viewBooking?._id === bookingId) {
        setViewBooking(res.data.booking);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = bookings.filter(
    (b) => statusFilter === "all" || b.status === statusFilter
  );

  const formatDT = (dt) =>
    new Date(dt).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div>
      <h1>Manage Bookings</h1>

      {feedback && (
        <Alert severity="success" onClose={() => setFeedback("")} sx={{ mb: 2 }}>
          {feedback}
        </Alert>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <div className="admin-section-card">
        <div className="admin-section-header">
          <h2>All Customer Rentals ({filtered.length})</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 13,
            }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : filtered.length === 0 ? (
          <p style={{ color: "#64748b", margin: 0 }}>No bookings match this filter.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Camera</th>
                  <th>Qty</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {b.userId?.name || "Unknown"}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        {b.userId?.email || "—"}
                      </div>
                    </td>
                    <td>{b.cameraId?.name || "Deleted Camera"}</td>
                    <td>{b.quantity || 1}</td>
                    <td>{formatDT(b.startDateTime)}</td>
                    <td>{formatDT(b.endDateTime)}</td>
                    <td>
                      <strong>₹{b.totalPrice}</strong>
                    </td>
                    <td>
                      <span className={`status-pill ${b.status}`}>{b.status}</span>
                    </td>
                    <td>
                      <IconButton
                        size="small"
                        onClick={(e) => handleOpenMenu(e, b)}
                        disabled={updatingId === b._id}
                        aria-label="booking actions"
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Three-dot Action Dropdown */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
        PaperProps={{ sx: { minWidth: 165, borderRadius: 2 } }}
      >
        <MenuItem onClick={handleView}>
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => menuBooking && updateStatus(menuBooking._id, "completed")}
          disabled={!menuBooking || menuBooking.status !== "active"}
          sx={{ color: "#1d4ed8" }}
        >
          <ListItemIcon>
            <CheckCircleOutlineIcon fontSize="small" sx={{ color: "#1d4ed8" }} />
          </ListItemIcon>
          <ListItemText>Complete</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => menuBooking && updateStatus(menuBooking._id, "cancelled")}
          disabled={!menuBooking || menuBooking.status !== "active"}
          sx={{ color: "#dc2626" }}
        >
          <ListItemIcon>
            <CancelOutlinedIcon fontSize="small" sx={{ color: "#dc2626" }} />
          </ListItemIcon>
          <ListItemText>Cancel</ListItemText>
        </MenuItem>
      </Menu>

      {/* Booking Details Modal */}
      <Dialog
        open={Boolean(viewBooking)}
        onClose={() => setViewBooking(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: "hidden",
            boxShadow: "0 24px 48px rgba(15, 23, 42, 0.22)",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "#0f172a",
            color: "#fff",
            py: 2,
            px: 3,
          }}
        >
          <Box>
            <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>
              Booking Details
            </div>
            {viewBooking && (
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                ID: #{viewBooking._id.slice(-8).toUpperCase()}
              </div>
            )}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {viewBooking && (
              <span className={`status-pill ${viewBooking.status}`}>
                {viewBooking.status}
              </span>
            )}
            <IconButton
              size="small"
              onClick={() => setViewBooking(null)}
              sx={{ color: "#cbd5e1", "&:hover": { color: "#fff" } }}
              aria-label="close modal"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3, bgcolor: "#f8fafc" }}>
          {viewBooking && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Camera Header Card */}
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  bgcolor: "#ffffff",
                  p: 1.75,
                  borderRadius: 2.5,
                  border: "1px solid #e2e8f0",
                }}
              >
                <Box
                  component="img"
                  src={viewBooking.cameraId?.image || "/images/image1.jpg"}
                  alt={viewBooking.cameraId?.name || "Camera"}
                  sx={{
                    width: 108,
                    height: 82,
                    objectFit: "cover",
                    borderRadius: 2,
                    flexShrink: 0,
                    bgcolor: "#f1f5f9",
                  }}
                />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      color: "#0369a1",
                      marginBottom: 2,
                    }}
                  >
                    {viewBooking.cameraId?.brand || "—"}
                    {viewBooking.cameraId?.category
                      ? ` • ${viewBooking.cameraId.category}`
                      : ""}
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#0f172a",
                      marginBottom: 4,
                    }}
                  >
                    {viewBooking.cameraId?.name || "Deleted Camera"}
                  </div>
                  <div style={{ fontSize: 13, color: "#475569" }}>
                    Qty:{" "}
                    <strong>
                      {viewBooking.quantity || 1} unit
                      {(viewBooking.quantity || 1) !== 1 ? "s" : ""}
                    </strong>{" "}
                    • Duration:{" "}
                    <strong>
                      {viewBooking.totalHours} hr
                      {viewBooking.totalHours !== 1 ? "s" : ""}
                    </strong>
                  </div>
                </Box>
              </Box>

              {/* Customer + Rental Schedule Grid */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    bgcolor: "#ffffff",
                    p: 2,
                    borderRadius: 2.5,
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#64748b",
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.4px",
                      mb: 1,
                    }}
                  >
                    <PersonOutlineIcon fontSize="small" sx={{ color: "#ff7a00" }} />
                    Customer
                  </Box>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                    {viewBooking.userId?.name || "Unknown"}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#475569",
                      marginTop: 3,
                      wordBreak: "break-word",
                    }}
                  >
                    {viewBooking.userId?.email || "—"}
                  </div>
                </Box>

                <Box
                  sx={{
                    bgcolor: "#ffffff",
                    p: 2,
                    borderRadius: 2.5,
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#64748b",
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.4px",
                      mb: 1,
                    }}
                  >
                    <CalendarTodayIcon fontSize="small" sx={{ color: "#ff7a00" }} />
                    Rental Window
                  </Box>
                  <div style={{ fontSize: 13, color: "#334155", marginBottom: 4 }}>
                    <span style={{ color: "#64748b" }}>From: </span>
                    <strong>{formatDT(viewBooking.startDateTime)}</strong>
                  </div>
                  <div style={{ fontSize: 13, color: "#334155" }}>
                    <span style={{ color: "#64748b" }}>To: </span>
                    <strong>{formatDT(viewBooking.endDateTime)}</strong>
                  </div>
                </Box>
              </Box>

              {/* Payment Summary Card */}
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  p: 2,
                  borderRadius: 2.5,
                  border: "1px solid #e2e8f0",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    color: "#64748b",
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.4px",
                    mb: 1.25,
                  }}
                >
                  <ReceiptLongIcon fontSize="small" sx={{ color: "#ff7a00" }} />
                  Payment Summary
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#475569", mb: 0.75 }}>
                  <span>
                    Rental Fee ({viewBooking.totalHours} hr
                    {viewBooking.totalHours !== 1 ? "s" : ""} ×{" "}
                    {viewBooking.quantity || 1} unit
                    {(viewBooking.quantity || 1) !== 1 ? "s" : ""})
                  </span>
                  <strong>₹{viewBooking.totalPrice}</strong>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#475569", mb: 1.25 }}>
                  <span>Refundable Security Deposit</span>
                  <strong>
                    {viewBooking.securityDeposit > 0
                      ? `₹${viewBooking.securityDeposit}`
                      : "₹0"}
                  </strong>
                </Box>

                <Divider />

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1.25 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                    Total Payable
                  </span>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#1f4068" }}>
                    ₹{viewBooking.totalPrice + (viewBooking.securityDeposit || 0)}
                  </span>
                </Box>
              </Box>

              {/* Notes (if any) */}
              {viewBooking.notes && (
                <Box
                  sx={{
                    bgcolor: "#fff7ed",
                    p: 2,
                    borderRadius: 2.5,
                    border: "1px solid #fed7aa",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#9a3412",
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.4px",
                      mb: 0.5,
                    }}
                  >
                    <NotesIcon fontSize="small" />
                    Customer Notes
                  </Box>
                  <div style={{ fontSize: 14, color: "#7c2d12" }}>
                    {viewBooking.notes}
                  </div>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2,
            bgcolor: "#ffffff",
            borderTop: "1px solid #e2e8f0",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", gap: 1 }}>
            {viewBooking?.status === "active" && (
              <>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => updateStatus(viewBooking._id, "completed")}
                  disabled={updatingId === viewBooking._id}
                  sx={{ textTransform: "none", bgcolor: "#2563eb" }}
                >
                  Mark Completed
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => updateStatus(viewBooking._id, "cancelled")}
                  disabled={updatingId === viewBooking._id}
                  sx={{ textTransform: "none" }}
                >
                  Cancel Booking
                </Button>
              </>
            )}
          </Box>
          <Button
            variant="outlined"
            onClick={() => setViewBooking(null)}
            sx={{ textTransform: "none" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default AdminBookings;

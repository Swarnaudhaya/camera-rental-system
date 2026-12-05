import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { Alert } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import api from "../../../api/axios";
import { useAuth } from "../../../Context/AuthContext";
import "./CameraDetails.css";

function getLocalDateTimeMin() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

function calculateEstimate(camera, startDateTime, endDateTime, quantity) {
  if (!camera || !startDateTime || !endDateTime) {
    return { hours: 0, rentalPrice: 0, deposit: 0 };
  }
  const diff = (new Date(endDateTime) - new Date(startDateTime)) / (1000 * 60 * 60);
  if (diff <= 0) return { hours: 0, rentalPrice: 0, deposit: 0 };

  const hours = Math.ceil(diff);
  let unitPrice;
  if (camera.pricePerDay > 0 && hours >= 24) {
    const fullDays = Math.floor(hours / 24);
    const remHours = hours % 24;
    unitPrice =
      fullDays * camera.pricePerDay +
      Math.min(remHours * camera.pricePerHour, camera.pricePerDay);
  } else {
    unitPrice = hours * camera.pricePerHour;
  }

  return {
    hours,
    rentalPrice: unitPrice * quantity,
    deposit: (camera.securityDeposit || 0) * quantity,
  };
}

function CameraDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();

  const [camera, setCamera] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [startDateTime, setStart] = useState("");
  const [endDateTime, setEnd] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [checkResult, setCheckResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    api
      .get(`/cameras/${id}`)
      .then((res) => {
        if (active) setCamera(res.data);
      })
      .catch((err) => {
        if (active) {
          setLoadError(err.response?.data?.message || "Camera not found");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    setCheckResult(null);
  }, [startDateTime, endDateTime, quantity]);

  const { hours, rentalPrice, deposit } = calculateEstimate(
    camera,
    startDateTime,
    endDateTime,
    quantity
  );

  const handleCheckAvailability = async () => {
    if (!startDateTime || !endDateTime) {
      setCheckResult({
        type: "error",
        message: "Please select both start and end date/time.",
      });
      return;
    }
    if (new Date(endDateTime) <= new Date(startDateTime)) {
      setCheckResult({
        type: "error",
        message: "End time must be after start time.",
      });
      return;
    }
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    setChecking(true);
    try {
      const res = await api.post("/bookings/check-availability", {
        cameraId: id,
        startDateTime,
        endDateTime,
        quantity,
      });
      setCheckResult({ type: "success", message: res.data.message });
    } catch (err) {
      setCheckResult({
        type: "error",
        message: err.response?.data?.message || "Failed to check availability.",
      });
    } finally {
      setChecking(false);
    }
  };

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    setBooking(true);
    try {
      await api.post("/bookings/book", {
        cameraId: id,
        startDateTime,
        endDateTime,
        quantity,
        notes,
      });
      navigate("/mybooking", {
        state: { bookingSuccess: `Booked ${camera.name} successfully!` },
      });
    } catch (err) {
      setCheckResult({
        type: "error",
        message: err.response?.data?.message || "Booking failed.",
      });
      setBooking(false);
    }
  };

  const getStockStatus = () => {
    if (!camera) return null;
    if (!camera.available || camera.stock === 0) {
      return { cls: "stock-out", label: "Unavailable" };
    }
    if (camera.availableNow === 0) {
      return { cls: "stock-low", label: "Busy Now • Future Slots Open" };
    }
    if (camera.availableNow <= 2) {
      return { cls: "stock-low", label: `Only ${camera.availableNow} free now` };
    }
    return { cls: "stock-ok", label: `${camera.availableNow} available now` };
  };

  if (loading) return <h2 className="loading">Loading...</h2>;
  if (loadError || !camera) {
    return (
      <div className="camera-details-container">
        <Alert severity="error">{loadError || "Camera not found"}</Alert>
      </div>
    );
  }

  const stockStatus = getStockStatus();
  const isUnavailable = !camera.available || camera.stock === 0;
  const nowMin = getLocalDateTimeMin();

  return (
    <div className="camera-details-container">
      <div className="camera-details-wrapper">
        <div className="back-link-bar">
          <Link to="/cameras" className="back-link-btn">
            <ArrowBackIcon fontSize="small" />
            Back to Cameras
          </Link>
        </div>

        <div className="camera-details-card">
          <div className="camera-details-media">
            <img src={camera.image || "/images/image1.jpg"} alt={camera.name} />
          </div>

          <div className="camera-info">
            <div className="camera-info-header">
              <span className="camera-brand-eyebrow">
                {camera.brand}
                {camera.category ? ` • ${camera.category}` : ""}
              </span>
              <span className={`stock-status ${stockStatus.cls}`}>
                {stockStatus.label}
              </span>
            </div>

            <h2>{camera.name}</h2>

            {camera.description && (
              <p className="camera-description">{camera.description}</p>
            )}

            <div className="camera-specs-grid">
              <div className="spec-box">
                <span className="spec-label">Hourly Rate</span>
                <span className="spec-value">₹{camera.pricePerHour}/hr</span>
              </div>

              <div className="spec-box">
                <span className="spec-label">Daily Rate (24h+)</span>
                <span className="spec-value">
                  {camera.pricePerDay > 0 ? `₹${camera.pricePerDay}/day` : "Standard"}
                </span>
              </div>

              <div className="spec-box">
                <span className="spec-label">Fleet Stock</span>
                <span className="spec-value">
                  {camera.stock} unit{camera.stock !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="spec-box">
                <span className="spec-label">Refundable Deposit</span>
                <span className="spec-value">
                  {camera.securityDeposit > 0 ? `₹${camera.securityDeposit}` : "None"}
                </span>
              </div>
            </div>

            {isAdmin ? (
              <Alert
                severity="info"
                sx={{ mt: 1 }}
                action={
                  <Link
                    to="/admin/camera"
                    style={{
                      color: "#0369a1",
                      fontWeight: 700,
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Manage Cameras →
                  </Link>
                }
              >
                Admin accounts cannot book rentals. Use a customer account to book.
              </Alert>
            ) : !showForm && (
              <button
                className="book-btn"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/login", { state: { from: location.pathname } });
                    return;
                  }
                  setShowForm(true);
                }}
                disabled={isUnavailable}
              >
                {isUnavailable
                  ? "Currently Unavailable"
                  : isAuthenticated
                  ? "Select Dates & Book"
                  : "Login to Book"}
              </button>
            )}

            {!isAdmin && showForm && (
              <div className="booking-form">
                <label htmlFor="start-dt">Start Date &amp; Time</label>
                <input
                  id="start-dt"
                  type="datetime-local"
                  value={startDateTime}
                  onChange={(e) => setStart(e.target.value)}
                  min={nowMin}
                />

                <label htmlFor="end-dt">End Date &amp; Time</label>
                <input
                  id="end-dt"
                  type="datetime-local"
                  value={endDateTime}
                  onChange={(e) => setEnd(e.target.value)}
                  min={startDateTime || nowMin}
                />

                {camera.stock > 1 && (
                  <>
                    <label htmlFor="qty-input">Quantity (Max {camera.stock})</label>
                    <input
                      id="qty-input"
                      type="number"
                      min={1}
                      max={camera.stock}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(
                          Math.max(1, Math.min(camera.stock, Number(e.target.value) || 1))
                        )
                      }
                    />
                  </>
                )}

                <label htmlFor="booking-notes">Pickup / Accessory Notes (optional)</label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  placeholder="e.g., Need extra battery or morning pickup"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                {hours > 0 && (
                  <div className="price-estimate">
                    <span>
                      ⏱ {hours} hour{hours !== 1 ? "s" : ""} × {quantity} unit
                      {quantity !== 1 ? "s" : ""}
                    </span>
                    <span>
                      Rental: <strong>₹{rentalPrice}</strong>
                      {deposit > 0 ? ` (+ ₹${deposit} deposit)` : ""}
                    </span>
                  </div>
                )}

                {checkResult && (
                  <div className={`avail-msg ${checkResult.type}`}>
                    {checkResult.message}
                  </div>
                )}

                <div className="booking-actions">
                  <button
                    className="check-btn"
                    onClick={handleCheckAvailability}
                    disabled={checking || !startDateTime || !endDateTime}
                  >
                    {checking ? "Checking..." : "Check Availability"}
                  </button>

                  {checkResult?.type === "success" && (
                    <button
                      className="confirm-btn"
                      onClick={handleBook}
                      disabled={booking}
                    >
                      {booking ? "Booking..." : "Confirm Booking"}
                    </button>
                  )}

                  <button
                    className="cancel-btn"
                    onClick={() => {
                      setShowForm(false);
                      setCheckResult(null);
                      setStart("");
                      setEnd("");
                      setNotes("");
                      setQuantity(1);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CameraDetails;

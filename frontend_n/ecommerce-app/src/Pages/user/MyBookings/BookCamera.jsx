import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";
import "./BookCamera.css";

function getLocalDateTimeMin() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

function BookCamera() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [camera, setCamera] = useState(null);
  const [startDateTime, setStart] = useState("");
  const [endDateTime, setEnd] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [checkResult, setCheckResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCheckResult(null);
  }, [startDateTime, endDateTime, quantity]);

  useEffect(() => {
    api
      .get(`/cameras/${id}`)
      .then((res) => setCamera(res.data))
      .catch(() =>
        setCheckResult({ type: "error", message: "Failed to load camera details." })
      );
  }, [id]);

  const calcHours = () => {
    if (!startDateTime || !endDateTime) return 0;
    const diff = (new Date(endDateTime) - new Date(startDateTime)) / (1000 * 60 * 60);
    return diff > 0 ? Math.ceil(diff) : 0;
  };

  const hours = calcHours();
  const estimatedCost = camera ? hours * camera.pricePerHour * quantity : 0;

  const handleCheck = async () => {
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
        message: err.response?.data?.message || "Availability check failed.",
      });
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post("/bookings/book", {
        cameraId: id,
        startDateTime,
        endDateTime,
        quantity,
      });
      navigate("/mybooking", {
        state: { bookingSuccess: `Booked ${camera?.name || "camera"} successfully!` },
      });
    } catch (err) {
      setCheckResult({
        type: "error",
        message: err.response?.data?.message || "Booking failed.",
      });
      setLoading(false);
    }
  };

  const nowMin = getLocalDateTimeMin();

  return (
    <div className="book-camera-container">
      <div className="book-card">
        <h2>Book Camera</h2>

        {camera && (
          <div className="camera-preview">
            <img src={camera.image} alt={camera.name} />
            <div className="preview-info">
              <strong>{camera.name}</strong>
              <span>{camera.brand}</span>
              <span className="rate">₹{camera.pricePerHour}/hr</span>
            </div>
          </div>
        )}

        <label>
          Start Date &amp; Time
          <input
            type="datetime-local"
            value={startDateTime}
            min={nowMin}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>

        <label>
          End Date &amp; Time
          <input
            type="datetime-local"
            value={endDateTime}
            min={startDateTime || nowMin}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>

        {camera?.stock > 1 && (
          <label>
            Quantity (Max {camera.stock})
            <input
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
          </label>
        )}

        {hours > 0 && (
          <div className="price-estimate">
            <span>
              ⏱ {hours} hour{hours !== 1 ? "s" : ""} × {quantity}
            </span>
            <span>× ₹{camera?.pricePerHour}/hr</span>
            <strong>= ₹{estimatedCost}</strong>
          </div>
        )}

        {checkResult && (
          <div className={`avail-msg ${checkResult.type}`}>
            {checkResult.message}
          </div>
        )}

        <div className="form-actions">
          <button
            className="check-btn"
            onClick={handleCheck}
            disabled={checking || !startDateTime || !endDateTime}
          >
            {checking ? "Checking..." : "Check Availability"}
          </button>

          {checkResult?.type === "success" && (
            <button
              className="confirm-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookCamera;

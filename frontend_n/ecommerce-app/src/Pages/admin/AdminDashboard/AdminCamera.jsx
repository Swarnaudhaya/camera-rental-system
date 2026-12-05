import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import api from "../../../api/axios";
import "./AdminCamera.css";

const CAMERA_CATEGORIES = [
  "DSLR Cameras",
  "Mirrorless Cameras",
  "Video Cameras",
  "Camera Lenses",
  "Accessories",
];

const INITIAL_FORM = {
  name: "",
  brand: "",
  category: "DSLR Cameras",
  description: "",
  pricePerHour: "",
  pricePerDay: "",
  securityDeposit: "",
  image: "",
  available: true,
  stock: 1,
};

function AdminCamera() {
  const [cameras, setCameras] = useState([]);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const getCameras = async () => {
    try {
      const res = await api.get("/cameras");
      setCameras(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cameras.");
    }
  };

  useEffect(() => {
    getCameras();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (parseInt(formData.stock, 10) < 0) {
      setError("Stock cannot be negative.");
      return;
    }

    try {
      if (editId) {
        await api.put(`/cameras/update/${editId}`, formData);
        setFeedback("Camera updated successfully.");
        setEditId(null);
      } else {
        await api.post("/cameras/add", formData);
        setFeedback("Camera added successfully.");
      }

      await getCameras();
      setFormData(INITIAL_FORM);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget._id;
    setDeleteTarget(null);
    setError("");
    setFeedback("");

    try {
      await api.delete(`/cameras/delete/${id}`);
      setFeedback("Camera deleted.");
      await getCameras();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed.");
    }
  };

  const editCamera = (cam) => {
    setFormData({
      name: cam.name || "",
      brand: cam.brand || "",
      category: cam.category || "DSLR Cameras",
      description: cam.description || "",
      pricePerHour: cam.pricePerHour || "",
      pricePerDay: cam.pricePerDay || "",
      securityDeposit: cam.securityDeposit || "",
      image: cam.image || "",
      available: cam.available ?? true,
      stock: cam.stock ?? 1,
    });
    setEditId(cam._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setFormData(INITIAL_FORM);
  };

  const getStockBadge = (stock, available) => {
    if (!available || stock === 0) return { label: "Out of Stock", cls: "badge-out" };
    if (stock <= 2) return { label: `Low Stock (${stock})`, cls: "badge-low" };
    return { label: `In Stock (${stock})`, cls: "badge-in" };
  };

  return (
    <div className="admin-container">
      <h2>{editId ? "Edit Camera" : "Manage Cameras"}</h2>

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

      <form className="camera-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Camera Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="brand"
          placeholder="Brand (e.g. Sony, Canon)"
          value={formData.brand}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          {CAMERA_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="pricePerHour"
          placeholder="Price Per Hour (₹)"
          value={formData.pricePerHour}
          onChange={handleChange}
          min="1"
          required
        />

        <input
          type="number"
          name="pricePerDay"
          placeholder="Price Per Day 24h+ (₹, optional)"
          value={formData.pricePerDay}
          onChange={handleChange}
          min="0"
        />

        <input
          type="number"
          name="securityDeposit"
          placeholder="Security Deposit (₹, optional)"
          value={formData.securityDeposit}
          onChange={handleChange}
          min="0"
        />

        <input
          type="number"
          name="stock"
          placeholder="Stock (units)"
          value={formData.stock}
          onChange={handleChange}
          min="0"
          required
        />

        <input
          type="text"
          name="image"
          placeholder="Image URL"
          value={formData.image}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          rows={2}
          placeholder="Short description & included kit items (e.g. 24-70mm lens, 2 batteries, SD card)"
          value={formData.description}
          onChange={handleChange}
        />

        <label className="available-toggle">
          <input
            type="checkbox"
            name="available"
            checked={formData.available}
            onChange={handleChange}
          />
          Available for Rent
        </label>

        <div className="form-buttons">
          <button type="submit">
            {editId ? "Update Camera" : "Add Camera"}
          </button>
          {editId && (
            <button type="button" className="cancel-btn" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="camera-grid">
        {cameras.map((cam) => {
          const badge = getStockBadge(cam.stock, cam.available);
          return (
            <div className="camera-card" key={cam._id}>
              <img src={cam.image} alt={cam.name} />

              <span className={`stock-badge ${badge.cls}`}>{badge.label}</span>

              <h3>{cam.name}</h3>
              <p>
                {cam.brand} • {cam.category || "DSLR Cameras"}
              </p>
              <p>
                <strong>₹{cam.pricePerHour}/hr</strong>
                {cam.pricePerDay > 0 ? ` • ₹${cam.pricePerDay}/day` : ""}
              </p>
              <p className="stock-count">
                Stock: <strong>{cam.stock} unit{cam.stock !== 1 ? "s" : ""}</strong>
              </p>

              <div className="card-buttons">
                <button className="edit-btn" onClick={() => editCamera(cam)}>
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => setDeleteTarget(cam)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete Camera?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.name}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default AdminCamera;

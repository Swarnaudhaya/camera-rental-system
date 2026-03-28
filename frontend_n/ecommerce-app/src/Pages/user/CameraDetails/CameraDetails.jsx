import React, { useEffect, useState } from "react";
import axios from "axios";
import "./CameraDetails.css";
import { useParams, useNavigate } from "react-router-dom";

function CameraDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [camera, setCamera] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getCamera = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/cameras/${id}`
        );
        setCamera(res.data);
      } catch (error) {
        console.log("Error fetching camera:", error);
      } finally {
        setLoading(false);
      }
    };

    getCamera();
  }, [id]);

  if (loading) {
    return <h2 className="loading">Loading...</h2>;
  }

  if (!camera) {
    return <h2 className="loading">Camera not found</h2>;
  }

  return (
    <div className="camera-details-container">
      <div className="camera-details-card">

        {/* IMAGE */}
        <img
          src={camera.image || "/default-camera.jpg"}
          alt={camera.name}
        />

        {/* INFO */}
        <div className="camera-info">
          <h2>{camera.name}</h2>

          <p><strong>Brand:</strong> {camera.brand}</p>

          <p>
            <strong>Price:</strong> ₹
            {camera.pricePerDay || camera.pricePerday} / day
          </p>

          <button
            onClick={() => navigate(`/book/${camera._id}`)}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default CameraDetails;
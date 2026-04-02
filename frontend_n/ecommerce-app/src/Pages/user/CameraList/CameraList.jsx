import React, { useEffect, useState } from "react";
import axios from "axios";
import "./CameraList.css";
import { Link, useLocation } from "react-router-dom";

function CameraList() {
  const [cameras, setCameras] = useState([]);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search") || "";

  const getCameras = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/cameras");
      setCameras(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getCameras();
  }, []);

  const filteredCameras = cameras.filter(
    (cam) =>
      cam.available === true &&
      (cam.name.toLowerCase().includes(search.toLowerCase()) ||
        cam.brand.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    /* FULL PAGE BACKGROUND */
    <div className="camera-page">

      <div className="camera-container">
        <h2>Available Cameras</h2>
        <div className="camera-grid">
          {filteredCameras.length === 0 ? (
            <p>No cameras found</p>
          ) : (
            filteredCameras.map((cam) => (
              <div className="camera-card" key={cam._id}>
                <Link to={`/camera/${cam._id}`}>
                  <img src={cam.image} alt={cam.name} />
                </Link>

                <h3>{cam.name}</h3>
                <p>Brand: {cam.brand}</p>
                <p>Price: ₹{cam.pricePerday} / day</p>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}

export default CameraList;
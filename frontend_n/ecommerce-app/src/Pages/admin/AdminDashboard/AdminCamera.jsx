import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminCamera.css";


function AdminCamera() {

  const [cameras, setCameras] = useState([]);

  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    pricePerday: "",
    image: "",
    available: true
  });

  const token = localStorage.getItem("token");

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


const handleSubmit = async (e) => {
e.preventDefault();

try {

  if (editId) {

    // UPDATE CAMERA
    await axios.put(
      `http://localhost:5000/api/cameras/update/${editId}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    alert("Camera Updated");

    setEditId(null);

  } else {

    // ADD CAMERA
    await axios.post(
      "http://localhost:5000/api/cameras/add",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    alert("Camera Added");
  }

  getCameras();

  setFormData({
    name: "",
    brand: "",
    pricePerday: "",
    image: "",
    available: true
  });

} catch (error) {
  console.log(error);
}

};

  const deleteCamera = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/cameras/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Camera Deleted");
      getCameras();

    } catch (error) {
      console.log(error);
    }
  };


  const editCamera = (cam) => {
      setFormData({
      name: cam.name,
      brand: cam.brand,
      pricePerday: cam.pricePerday,
      image: cam.image,
      available: cam.available
    });

    setEditId(cam._id);
};


  return (
    <div className="admin-container">

      <h2>Camera Details</h2>

      {/* Add Camera Form */}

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
          placeholder="Brand"
          value={formData.brand}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="pricePerday"
          placeholder="Price Per Day"
          value={formData.pricePerday}
          onChange={handleChange}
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

        <button type="submit">{editId ? "Update Camera" : "Add Camera"}</button>

      </form>

      {/* Camera List */}

      <div className="camera-grid">

        {cameras.map((cam) => (

          <div className="camera-card" key={cam._id}>

            <img src={cam.image} alt={cam.name} />

            <h3>{cam.name}</h3>

            <p>Brand: {cam.brand}</p>

            <p>₹{cam.pricePerday}/day</p>

            <button onClick={() => editCamera(cam)}> Edit </button>

            <button onClick={() => deleteCamera(cam._id)}>
              Delete
            </button>

          </div>

        ))}

      </div>

    </div>
  );
}

export default AdminCamera;
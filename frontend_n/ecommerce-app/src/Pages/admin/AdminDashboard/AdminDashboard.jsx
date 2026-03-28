import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import axios from "axios";


function AdminDashboard() {

  const navigate = useNavigate();

  const [cameraCount, setCameraCount] = useState(0);

    useEffect(() => {
    getCounts();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  const getCounts = async () => {
    try {

      const cameras = await axios.get("http://localhost:5000/api/cameras");
      setCameraCount(cameras.data.length);
    }
    catch (error) {
      console.log(error);
    }
  };

  return (

    <div className="admin-layout">

      {/* Sidebar */}

      <div className="sidebar">

        <h2 className="logo">LensLease</h2>

        <ul>

          <li>
            <Link to="/admin-dashboard">Dashboard</Link>
          </li>

          <li>
            <Link to="/admin/camera">Cameras</Link>
          </li>

          <li>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </li>

        </ul>

      </div>


      {/* Main Content */}

      <div className="admin-main">

        <h1>Admin Dashboard</h1>

        <div className="dashboard-cards">

          <div className="card">
            <h3>Total Cameras</h3>
            <p>{cameraCount}</p>
          </div>

        </div>

        {/* Nested Pages */}
        <Outlet />

      </div>

    </div>

  );
}

export default AdminDashboard;
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, CircularProgress } from "@mui/material";
import api from "../../../api/axios";
import { useAuth } from "../../../Context/AuthContext";
import "./CameraList.css";

const CAMERA_CATEGORIES = [
  "All",
  "DSLR Cameras",
  "Mirrorless Cameras",
  "Video Cameras",
  "Camera Lenses",
  "Accessories",
];

function CameraList() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [brandFilter, setBrandFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search") || "";
  const selectedCategory = queryParams.get("category") || "All";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api
      .get("/cameras")
      .then((res) => {
        if (active) setCameras(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load cameras.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const brands = useMemo(() => {
    const set = new Set(cameras.map((c) => c.brand).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [cameras]);

  const showCategoryDropdown = useMemo(
    () => cameras.some((c) => Boolean(c.category)) || selectedCategory !== "All",
    [cameras, selectedCategory]
  );

  const handleCategoryChange = (cat) => {
    const params = new URLSearchParams(location.search);
    if (cat === "All") params.delete("category");
    else params.set("category", cat);
    const qs = params.toString();
    navigate(qs ? `/cameras?${qs}` : "/cameras");
  };

  const clearAllFilters = () => {
    setBrandFilter("All");
    setSortBy("default");
    navigate("/cameras");
  };

  const filteredCameras = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cameras.filter((cam) => {
      if (!cam.available) return false;
      if (selectedCategory !== "All" && cam.category !== selectedCategory) {
        return false;
      }
      if (brandFilter !== "All" && cam.brand !== brandFilter) {
        return false;
      }
      if (q) {
        const matchName = cam.name?.toLowerCase().includes(q);
        const matchBrand = cam.brand?.toLowerCase().includes(q);
        const matchCat = cam.category?.toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchCat) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerHour - b.pricePerHour);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerHour - a.pricePerHour);
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [cameras, selectedCategory, brandFilter, search, sortBy]);

  const getStockLabel = (cam) => {
    if (cam.stock === 0) return { cls: "badge-out", text: "Unavailable" };
    if (cam.availableNow === 0) {
      return { cls: "badge-low", text: "Busy Now" };
    }
    if (cam.availableNow <= 2) {
      return { cls: "badge-low", text: `Only ${cam.availableNow} left` };
    }
    return { cls: "badge-ok", text: `${cam.availableNow} Available` };
  };

  const hasActiveFilters =
    selectedCategory !== "All" ||
    brandFilter !== "All" ||
    search.trim() !== "" ||
    sortBy !== "default";

  return (
    <div className="camera-page">
      <div className="camera-container">
        {/* Clean Header + Inline Toolbar */}
        <div className="camera-header">
          <div className="camera-header-text">
            <h2>Available Cameras</h2>
            <p className="camera-subtitle">
              {search
                ? `Showing results for "${search}"`
                : `${filteredCameras.length} camera${
                    filteredCameras.length !== 1 ? "s" : ""
                  } ready to book`}
            </p>
          </div>

          <div className="camera-toolbar">
            {showCategoryDropdown && (
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Filter by category"
              >
                {CAMERA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            )}

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Filter by brand"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All Brands" : b}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort cameras"
            >
              <option value="default">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="clear-filters-btn"
                onClick={clearAllFilters}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
            <CircularProgress sx={{ color: "#ff7a00" }} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ maxWidth: 500, mx: "auto" }}>
            {error}
          </Alert>
        ) : (
          <div className="camera-grid">
            {filteredCameras.length === 0 ? (
              <p className="no-result">No cameras match your current filters.</p>
            ) : (
              filteredCameras.map((cam) => {
                const stockLabel = getStockLabel(cam);
                const unavailable = cam.stock === 0;
                return (
                  <div className="camera-card" key={cam._id}>
                    <Link
                      to={`/camera/${cam._id}`}
                      className="camera-card-media"
                    >
                      <img src={cam.image} alt={cam.name} />
                      <span className={`stock-badge ${stockLabel.cls}`}>
                        {stockLabel.text}
                      </span>
                    </Link>

                    <div className="camera-card-body">
                      <div className="camera-card-meta">
                        <span className="camera-brand-label">{cam.brand}</span>
                        {cam.category && (
                          <span className="camera-cat-tag">{cam.category}</span>
                        )}
                      </div>

                      <h3>{cam.name}</h3>

                      <div className="camera-card-footer">
                        <div className="camera-price-wrap">
                          <p className="price">
                            ₹{cam.pricePerHour}
                            <span>/hr</span>
                          </p>
                          {cam.pricePerDay > 0 && (
                            <p className="daily-rate">₹{cam.pricePerDay}/day</p>
                          )}
                        </div>

                        <Link
                          to={`/camera/${cam._id}`}
                          className={`view-btn ${
                            unavailable ? "btn-disabled" : ""
                          }`}
                        >
                          {unavailable
                            ? "Unavailable"
                            : isAdmin
                            ? "View Details"
                            : "View & Book"}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CameraList;

import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyBooking.css";
import { useLocation } from "react-router-dom";

function MyBooking() {
  const [bookings, setBookings] = useState([]);

  /* ✅ GET SEARCH FROM URL */
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search") || "";

  /* ✅ FETCH BOOKINGS */
  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("http://localhost:5000/api/bookings/mybooking", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setBookings(res.data))
      .catch((err) => console.log(err));
  }, []);

  /* ✅ FILTER BOOKINGS BASED ON SEARCH */
  const filteredBookings = bookings.filter((b) =>
    b.cameraId?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mybooking-page">
      <div className="mybooking-container">
        <h2>My Bookings</h2>

        {/* ✅ NO BOOKINGS */}
        {bookings.length === 0 ? (
          <p>No bookings yet</p>
        ) : (
          <>
            {/* ✅ NO SEARCH RESULT */}
            {filteredBookings.length === 0 ? (
              <p>No matching bookings</p>
            ) : (
              <div className="bookings-grid">
                {filteredBookings.map((b) => (
                  <div className="booking-card" key={b._id}>

                    {/* STATUS BADGE */}
                    <span className="badge">Booked</span>

                    <img
                      src={b.cameraId?.image || "/default.jpg"}
                      alt={b.cameraId?.name || "camera"}
                    />

                    <div className="booking-card-details">
                      <h3>{b.cameraId?.name || "Unknown Camera"}</h3>

                      <p>
                        From:{" "}
                        {new Date(b.startDate).toLocaleDateString()}
                      </p>

                      <p>
                        To:{" "}
                        {new Date(b.endDate).toLocaleDateString()}
                      </p>

                      <p className="price">₹{b.totalPrice}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyBooking;
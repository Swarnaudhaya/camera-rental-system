import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyBooking.css";

function MyBooking() {
  const [bookings, setBookings] = useState([]);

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

  return (
    <div className="mybooking-container">
      <h2>My Bookings</h2>

      {bookings.length === 0 ? (
        <p>No bookings yet</p>
      ) : (
        <div className="bookings-grid">
          {bookings.map((b) => (
            <div className="booking-card" key={b._id}>
              <img src={b.cameraId.image} alt={b.cameraId.name} />
              <div className="booking-card-details">
                <h3>{b.cameraId.name}</h3>
                <p>From: {new Date(b.startDate).toLocaleDateString()}</p>
                <p>To: {new Date(b.endDate).toLocaleDateString()}</p>
                <p>Total Price: ₹{b.totalPrice}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBooking;
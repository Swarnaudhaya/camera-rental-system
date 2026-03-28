const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

require("dotenv").config();

const authRoutes = require("./routes/auth")
const cameraRoutes = require("./routes/camera")
const bookingRoutes = require("./routes/booking")

const app = express();

connectDB();

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes)
app.use("/api/cameras", cameraRoutes)
app.use("/api/bookings", bookingRoutes)

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("Server running at port http://localhost:5000")
})
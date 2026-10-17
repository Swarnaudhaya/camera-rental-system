const express = require("express");
const router = express.Router();
const Camera = require("../models/Camera");
const Booking = require("../models/Booking");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");


/* GET ALL CAMERAS — with live available units injected */
router.get("/", async (req, res) => {
  try {
    const cameras = await Camera.find();
    const now = new Date();

    const camerasWithAvailability = await Promise.all(
      cameras.map(async (cam) => {

        // Count all active bookings that haven't ended yet
        // (both ongoing AND future bookings reduce the stock)
        const pendingBookings = await Booking.countDocuments({
          cameraId:    cam._id,
          status:      "active",
          endDateTime: { $gt: now }
        });

        return {
          ...cam.toObject(),
          availableNow: Math.max(0, cam.stock - pendingBookings)
        };
      })
    );

    res.json(camerasWithAvailability);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* GET SINGLE CAMERA — with live available units */
router.get("/:id", async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);
    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }

    const now = new Date();
    const pendingBookings = await Booking.countDocuments({
      cameraId:    camera._id,
      status:      "active",
      endDateTime: { $gt: now }
    });

    res.json({
      ...camera.toObject(),
      availableNow: Math.max(0, camera.stock - pendingBookings)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ADD CAMERA (ADMIN ONLY) */
router.post("/add", protect, adminOnly, async (req, res) => {
  try {
    const { name, brand, pricePerHour, image, available, stock } = req.body;

    if (!name || !brand || !pricePerHour || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const camera = new Camera({ name, brand, pricePerHour, image, available, stock: stock ?? 1 });
    await camera.save();
    res.status(201).json({ message: "Camera saved successfully", camera });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* DELETE CAMERA (ADMIN ONLY) */
router.delete("/delete/:id", protect, adminOnly, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: "Camera not found" });
    await camera.deleteOne();
    res.json({ message: "Camera deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* UPDATE CAMERA (ADMIN ONLY) */
router.put("/update/:id", protect, adminOnly, async (req, res) => {
  try {
    const camera = await Camera.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!camera) return res.status(404).json({ message: "Camera not found" });
    res.json({ message: "Camera updated successfully", camera });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
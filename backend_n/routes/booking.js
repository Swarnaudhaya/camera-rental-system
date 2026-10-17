const express = require("express")
const router  = express.Router()

const Booking = require("../models/Booking")
const Camera  = require("../models/Camera")
const protect  = require("../middleware/authMiddleware")
const adminOnly = require("../middleware/adminMiddleware")


/* ── GET USER BOOKINGS ── */
router.get("/mybooking", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("cameraId")
      .sort({ createdAt: -1 })
    res.json(bookings)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


/* ── GET ALL BOOKINGS (ADMIN ONLY) ── */
router.get("/allbookings", protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("cameraId")
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
    res.json(bookings)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


/* ── CHECK AVAILABILITY ── */
router.post("/check-availability", protect, async (req, res) => {
  try {
    const { cameraId, startDateTime, endDateTime } = req.body

    const camera = await Camera.findById(cameraId)
    if (!camera) return res.status(404).json({ message: "Camera not found" })

    if (!camera.available) {
      return res.status(400).json({
        available: false,
        message: "This camera is not available for rent."
      })
    }

    const start = new Date(startDateTime)
    const end   = new Date(endDateTime)

    const overlapping = await Booking.countDocuments({
      cameraId,
      status: "active",
      startDateTime: { $lt: end },
      endDateTime:   { $gt: start }
    })

    const availableUnits = camera.stock - overlapping

    if (availableUnits <= 0) {
      return res.status(400).json({
        available: false,
        message: `Sorry! All ${camera.stock} unit(s) of "${camera.name}" are already booked for the selected time slot. Please choose a different date/time.`
      })
    }

    res.json({
      available:      true,
      availableUnits,
      totalStock:     camera.stock,
      message:        `Available! ${availableUnits} unit(s) free for your selected slot.`
    })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


/* ── CREATE BOOKING ── */
router.post("/book", protect, async (req, res) => {
  try {
    const { cameraId, startDateTime, endDateTime } = req.body

    const camera = await Camera.findById(cameraId)
    if (!camera) return res.status(404).json({ message: "Camera not found" })

    if (!camera.available) {
      return res.status(400).json({ message: "This camera is not available for rent." })
    }

    const start = new Date(startDateTime)
    const end   = new Date(endDateTime)

    if (end <= start) {
      return res.status(400).json({ message: "End time must be after start time." })
    }

    const overlapping = await Booking.countDocuments({
      cameraId,
      status: "active",
      startDateTime: { $lt: end },
      endDateTime:   { $gt: start }
    })

    const availableUnits = camera.stock - overlapping

    if (availableUnits <= 0) {
      return res.status(400).json({
        message: `No units available! All ${camera.stock} unit(s) of "${camera.name}" are already booked from ${start.toLocaleString()} to ${end.toLocaleString()}. Please choose a different time slot.`
      })
    }

    const totalHours = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60)))
    const totalPrice = totalHours * camera.pricePerHour

    const booking = new Booking({
      userId:        req.user.id,
      cameraId,
      startDateTime: start,
      endDateTime:   end,
      totalHours,
      totalPrice
    })
    await booking.save()

    res.status(201).json({
      message: "Booking successful!",
      booking,
      summary: {
        camera:         camera.name,
        hours:          totalHours,
        pricePerHour:   camera.pricePerHour,
        totalPrice,
        remainingUnits: availableUnits - 1
      }
    })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


/* ── CANCEL BOOKING ── */
router.put("/cancel/:id", protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, userId: req.user.id })

    if (!booking) return res.status(404).json({ message: "Booking not found" })
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" })
    }

    booking.status = "cancelled"
    await booking.save()

    res.json({ message: "Booking cancelled successfully", booking })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


module.exports = router
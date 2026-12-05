const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Booking = require("../models/Booking");
const Camera = require("../models/Camera");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

/**
 * Transitions active bookings whose rental period has ended to "completed".
 */
async function syncCompletedBookings() {
  await Booking.updateMany(
    { status: "active", endDateTime: { $lte: new Date() } },
    { $set: { status: "completed" } }
  );
}

/**
 * Calculates rental price using daily rate when >= 24h and pricePerDay is set,
 * otherwise hourly rate.
 */
function calculateRentalPrice(camera, totalHours, quantity) {
  let unitPrice;
  if (camera.pricePerDay > 0 && totalHours >= 24) {
    const fullDays = Math.floor(totalHours / 24);
    const remHours = totalHours % 24;
    unitPrice =
      fullDays * camera.pricePerDay +
      Math.min(remHours * camera.pricePerHour, camera.pricePerDay);
  } else {
    unitPrice = totalHours * camera.pricePerHour;
  }
  return unitPrice * quantity;
}

/**
 * Validates dates, camera status, and overlapping booked quantity for a slot.
 */
async function validateAndCheckAvailability({
  cameraId,
  startDateTime,
  endDateTime,
  quantity = 1,
}) {
  if (!mongoose.Types.ObjectId.isValid(cameraId)) {
    return { ok: false, status: 400, message: "Invalid camera ID." };
  }

  const camera = await Camera.findById(cameraId);
  if (!camera) {
    return { ok: false, status: 404, message: "Camera not found." };
  }

  if (!camera.available || camera.stock <= 0) {
    return {
      ok: false,
      status: 400,
      message: "This camera is currently unavailable for rent.",
    };
  }

  const start = new Date(startDateTime);
  const end = new Date(endDateTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { ok: false, status: 400, message: "Invalid start or end date/time." };
  }

  if (start < new Date(Date.now() - 60 * 1000)) {
    return { ok: false, status: 400, message: "Start time cannot be in the past." };
  }

  if (end <= start) {
    return { ok: false, status: 400, message: "End time must be after start time." };
  }

  const requestedQty = Math.max(1, parseInt(quantity, 10) || 1);

  const overlapResult = await Booking.aggregate([
    {
      $match: {
        cameraId: camera._id,
        status: "active",
        startDateTime: { $lt: end },
        endDateTime: { $gt: start },
      },
    },
    {
      $group: {
        _id: null,
        bookedUnits: { $sum: { $ifNull: ["$quantity", 1] } },
      },
    },
  ]);

  const bookedUnits = overlapResult[0]?.bookedUnits || 0;
  const availableUnits = camera.stock - bookedUnits;

  if (availableUnits < requestedQty) {
    return {
      ok: false,
      status: 400,
      message:
        availableUnits <= 0
          ? `Sorry! All ${camera.stock} unit(s) of "${camera.name}" are already booked for the selected time slot.`
          : `Only ${availableUnits} unit(s) of "${camera.name}" are free for the selected slot (you requested ${requestedQty}).`,
    };
  }

  return {
    ok: true,
    camera,
    start,
    end,
    quantity: requestedQty,
    availableUnits,
  };
}

/* ── GET USER BOOKINGS ── */
router.get("/mybooking", protect, async (req, res) => {
  try {
    await syncCompletedBookings();
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("cameraId")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ── GET ALL BOOKINGS (ADMIN ONLY) ── */
router.get("/allbookings", protect, adminOnly, async (req, res) => {
  try {
    await syncCompletedBookings();
    const bookings = await Booking.find()
      .populate("cameraId")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ── CHECK AVAILABILITY ── */
router.post("/check-availability", protect, async (req, res) => {
  try {
    const check = await validateAndCheckAvailability(req.body);
    if (!check.ok) {
      return res
        .status(check.status)
        .json({ available: false, message: check.message });
    }

    const totalHours = Math.max(
      1,
      Math.ceil((check.end - check.start) / (1000 * 60 * 60))
    );
    const estimatedPrice = calculateRentalPrice(
      check.camera,
      totalHours,
      check.quantity
    );
    const deposit = (check.camera.securityDeposit || 0) * check.quantity;

    res.json({
      available: true,
      availableUnits: check.availableUnits,
      totalStock: check.camera.stock,
      totalHours,
      estimatedPrice,
      securityDeposit: deposit,
      message: `Available! ${check.availableUnits} unit(s) free for your selected slot.`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ── CREATE BOOKING ── */
router.post("/book", protect, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot place customer bookings.",
      });
    }

    const check = await validateAndCheckAvailability(req.body);
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }

    const { camera, start, end, quantity, availableUnits } = check;
    const totalHours = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60)));
    const totalPrice = calculateRentalPrice(camera, totalHours, quantity);
    const securityDeposit = (camera.securityDeposit || 0) * quantity;

    const booking = new Booking({
      userId: req.user.id,
      cameraId: camera._id,
      quantity,
      startDateTime: start,
      endDateTime: end,
      totalHours,
      totalPrice,
      securityDeposit,
      notes: req.body.notes?.trim() || "",
    });
    await booking.save();

    res.status(201).json({
      message: "Booking successful!",
      booking,
      summary: {
        camera: camera.name,
        quantity,
        hours: totalHours,
        pricePerHour: camera.pricePerHour,
        totalPrice,
        securityDeposit,
        remainingUnits: availableUnits - quantity,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ── CANCEL BOOKING (USER) ── */
router.put("/cancel/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }
    if (booking.status === "completed") {
      return res
        .status(400)
        .json({ message: "Completed bookings cannot be cancelled" });
    }
    if (new Date() >= booking.startDateTime) {
      return res.status(400).json({
        message:
          "Cannot cancel a rental that has already started. Please contact support.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ── UPDATE BOOKING STATUS (ADMIN ONLY) ── */
router.put("/admin/status/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const { status } = req.body;
    if (!["active", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const existing = await Booking.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Booking not found" });

    if (existing.status !== "active") {
      return res.status(400).json({
        message: `Booking is already ${existing.status} and cannot be changed.`,
      });
    }

    existing.status = status;
    await existing.save();

    const booking = await Booking.findById(existing._id)
      .populate("cameraId")
      .populate("userId", "name email");

    res.json({ message: `Booking marked as ${status}`, booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

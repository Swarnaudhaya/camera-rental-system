const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Camera = require("../models/Camera");
const Booking = require("../models/Booking");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

/**
 * Counts currently ongoing booked units for the given camera IDs at `now`.
 * Future bookings do not reduce `availableNow` so users can still book open slots.
 */
async function getOngoingUnitsByCamera(cameraIds, now) {
  if (!cameraIds.length) return new Map();

  const rows = await Booking.aggregate([
    {
      $match: {
        cameraId: { $in: cameraIds },
        status: "active",
        startDateTime: { $lte: now },
        endDateTime: { $gt: now },
      },
    },
    {
      $group: {
        _id: "$cameraId",
        bookedUnits: { $sum: { $ifNull: ["$quantity", 1] } },
      },
    },
  ]);

  return new Map(rows.map((r) => [String(r._id), r.bookedUnits]));
}

/* GET ALL CAMERAS — with live available units injected */
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { brand: regex }, { category: regex }];
    }

    const cameras = await Camera.find(filter).sort({ createdAt: -1 });
    const now = new Date();
    const ongoingMap = await getOngoingUnitsByCamera(
      cameras.map((c) => c._id),
      now
    );

    const camerasWithAvailability = cameras.map((cam) => {
      const ongoing = ongoingMap.get(String(cam._id)) || 0;
      return {
        ...cam.toObject(),
        availableNow: Math.max(0, cam.stock - ongoing),
      };
    });

    res.json(camerasWithAvailability);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* GET SINGLE CAMERA — with live available units */
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid camera ID" });
    }

    const camera = await Camera.findById(req.params.id);
    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }

    const now = new Date();
    const ongoingMap = await getOngoingUnitsByCamera([camera._id], now);
    const ongoing = ongoingMap.get(String(camera._id)) || 0;

    res.json({
      ...camera.toObject(),
      availableNow: Math.max(0, camera.stock - ongoing),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ADD CAMERA (ADMIN ONLY) */
router.post("/add", protect, adminOnly, async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      description,
      pricePerHour,
      pricePerDay,
      securityDeposit,
      image,
      available,
      stock,
    } = req.body;

    if (!name?.trim() || !brand?.trim() || !pricePerHour || !image?.trim()) {
      return res
        .status(400)
        .json({ message: "Name, brand, price per hour, and image are required" });
    }

    if (Number(pricePerHour) <= 0 || Number(stock ?? 1) < 0) {
      return res.status(400).json({ message: "Invalid price or stock value" });
    }

    const camera = new Camera({
      name: name.trim(),
      brand: brand.trim(),
      category: category || "DSLR Cameras",
      description: description?.trim() || "",
      pricePerHour: Number(pricePerHour),
      pricePerDay: Number(pricePerDay || 0),
      securityDeposit: Number(securityDeposit || 0),
      image: image.trim(),
      available: available ?? true,
      stock: Number(stock ?? 1),
    });

    await camera.save();
    res.status(201).json({ message: "Camera saved successfully", camera });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* DELETE CAMERA (ADMIN ONLY) */
router.delete("/delete/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid camera ID" });
    }

    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: "Camera not found" });

    const activeBookings = await Booking.countDocuments({
      cameraId: camera._id,
      status: "active",
      endDateTime: { $gt: new Date() },
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        message: `Cannot delete "${camera.name}" because it has ${activeBookings} active booking(s). Mark it unavailable instead.`,
      });
    }

    await camera.deleteOne();
    res.json({ message: "Camera deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* UPDATE CAMERA (ADMIN ONLY) */
router.put("/update/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid camera ID" });
    }

    const {
      name,
      brand,
      category,
      description,
      pricePerHour,
      pricePerDay,
      securityDeposit,
      image,
      available,
      stock,
    } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (brand !== undefined) updates.brand = String(brand).trim();
    if (category !== undefined) updates.category = category;
    if (description !== undefined) updates.description = String(description).trim();
    if (pricePerHour !== undefined) updates.pricePerHour = Number(pricePerHour);
    if (pricePerDay !== undefined) updates.pricePerDay = Number(pricePerDay);
    if (securityDeposit !== undefined) updates.securityDeposit = Number(securityDeposit);
    if (image !== undefined) updates.image = String(image).trim();
    if (available !== undefined) updates.available = Boolean(available);
    if (stock !== undefined) updates.stock = Number(stock);

    if (updates.pricePerHour !== undefined && updates.pricePerHour <= 0) {
      return res.status(400).json({ message: "Price per hour must be positive" });
    }
    if (updates.stock !== undefined && updates.stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    const camera = await Camera.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!camera) return res.status(404).json({ message: "Camera not found" });

    res.json({ message: "Camera updated successfully", camera });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

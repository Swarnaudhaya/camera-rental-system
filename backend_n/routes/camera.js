const express = require("express");
const router = express.Router();
const Camera = require("../models/Camera");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");


/* GET ALL CAMERAS */
router.get("/", async (req, res) => {
  try {
    const cameras = await Camera.find();
    res.json(cameras);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* GET SINGLE CAMERA */
router.get("/:id", async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);

    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }
    res.json(camera);
  } 
    catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ADD CAMERA (ADMIN ONLY) */
router.post("/add", protect, adminOnly, async (req, res) => {
  try {

    const { name, brand, pricePerday, image, available } = req.body;

    if (!name || !brand || !pricePerday || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const camera = new Camera({
      name,
      brand,
      pricePerday,
      image,
      available
    });

    await camera.save();

    res.status(201).json({ message: "Camera saved successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* DELETE CAMERA (ADMIN ONLY) */
router.delete("/delete/:id", protect, adminOnly, async (req, res) => {

  try {

    const camera = await Camera.findById(req.params.id);

    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }

    await camera.deleteOne();

    res.json({ message: "Camera deleted successfully" });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

/* UPDATE CAMERA */
router.put("/update/:id", protect, adminOnly, async (req, res) => {
  try {

    const camera = await Camera.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!camera) {
      return res.status(404).json({ message: "Camera not found" });
    }

    res.json({
      message: "Camera updated successfully",
      camera
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
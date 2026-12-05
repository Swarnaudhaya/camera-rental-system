const mongoose = require("mongoose");

const CAMERA_CATEGORIES = [
  "DSLR Cameras",
  "Mirrorless Cameras",
  "Video Cameras",
  "Camera Lenses",
  "Accessories",
];

const cameraSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: CAMERA_CATEGORIES,
      default: "DSLR Cameras",
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerDay: {
      type: Number,
      default: 0,
      min: 0,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      required: true,
    },
    available: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 1,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Camera", cameraSchema);

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

  userId:{
    type: mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },

  cameraId:{
    type: mongoose.Schema.Types.ObjectId,
    ref:"Camera",
    required:true
  },

  startDateTime:{
    type:Date,
    required:true
  },

  endDateTime:{
    type:Date,
    required:true
  },

  totalHours:{
    type:Number,
    required:true
  },

  totalPrice:{
    type:Number,
    required:true
  },

  status:{
    type:String,
    enum:["active","completed","cancelled"],
    default:"active",   // ← ensures every new booking always has status set
    required:true
  }

},{
  timestamps:true
})

module.exports = mongoose.model("Booking", bookingSchema);
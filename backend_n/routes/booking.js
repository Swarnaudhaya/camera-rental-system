const express = require("express")
const router = express.Router()

const Booking = require("../models/Booking")
const Camera = require("../models/Camera")

const protect = require("../middleware/authMiddleware")

/* GET USER BOOKINGS */

router.get("/mybooking", protect, async(req,res)=>{

  try{

    const bookings = await Booking.find({userId:req.user.id})
    .populate("cameraId")

    res.json(bookings)

  }

  catch(error){

    res.status(500).json({error:error.message})

  }

})



/* CREATE BOOKING */

router.post("/book", protect, async(req,res)=>{

  try{

    const {cameraId,startDate,endDate} = req.body

    const camera = await Camera.findById(cameraId)

    if(!camera){
      return res.status(404).json({message:"Camera not found"})
    }

    const days =
    (new Date(endDate) - new Date(startDate))
    /(1000*60*60*24)

    const totalPrice = days * camera.pricePerday

    const booking = new Booking({

      userId:req.user.id,
      cameraId,
      startDate,
      endDate,
      totalPrice

    })

    await booking.save()

    res.status(201).json({

      message:"Booking successful",
      booking

    })

  }

  catch(error){

    res.status(500).json({error:error.message})

  }

})

module.exports = router
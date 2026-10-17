const mongoose = require("mongoose");

const cameraSchema = mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    brand:{
        type:String,
        required:true,
    },
    pricePerHour:{
        type:Number,
        required:true
    },
    image:{
        type:String,
        required:true,
    },
    available:{
        type:Boolean,
        default:true,
    },
    stock:{
        type:Number,
        required:true,
        default:1,
        min:0
    }
    
}, { timestamps:true })

module.exports = mongoose.model("Camera", cameraSchema)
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
    pricePerday:{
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
    }
    
}, { timestamps:true })

module.exports = mongoose.model("Camera", cameraSchema)
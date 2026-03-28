const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../models/USer");
const jwt = require("jsonwebtoken");


router.post("/register", async(req, res) => {
    try{
    const {name, email, password} = req.body;

    if(!name || !email || !password){
        return res.status(400).json({message:"All fields are required"})
    }

    const existingUser = await User.findOne({email})
    if(existingUser){
        return res.status(400).json({message:"User Already Exists"})
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
        name,
        email,
        password:hashedPassword
    })

    await newUser.save();
    return res.status(201).json({message:"Registered Successfully"})
    }

    catch(error){ 
        return res.status(500).json ({error:error.message})
    }
})

router.post("/login", async(req, res) => {
    try{
        const {email, password} = req.body;

        console.log("Login email:", email)

        if(!email || !password){
            return res.status(400).json({message:"All fields are required"})
        }

        const user = await User.findOne({email})

        console.log("User from DB:", user);

        if(!user){
            return res.status(400).json({message:"User not found"})
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(401).json({message:"Password Incorrect"})
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            "mysecretkey",
            { expiresIn: "1d" }
        )
        res.status(200).json({
            message:"Login Successfully",
            token,
            role: user.role
        })
    }

    catch(error){
        return res.status(500).json({error: error.message})
    }
})
        

module.exports = router;
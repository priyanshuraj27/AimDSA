
import mongoose from "mongoose";
import express from "express";
const app = express();
const connectDB = async () => {
    try{
       const connectionInstance = await mongoose.connect(process.env.MONGODB_URI, {
           serverSelectionTimeoutMS: 5000,
           socketTimeoutMS: 45000,
       })
       console.log(`MONGODB connected !!! DB HOST : ${connectionInstance.connection.host}\n`);
    }   
    catch(error){
        console.log("MONGODB connection failed",error);
        console.log("Retrying in 2 seconds...");
        setTimeout(() => connectDB(), 2000);
    }
}

export default connectDB;
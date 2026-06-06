import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL;

let isConnected = false;

async function dbConnect() {
  if (!MONGODB_URL) {
    throw new Error("MONGODB_URL environment variable is not set");
  }

  if(isConnected) {
    console.log("MongoDB is already connected");
    return
  }
  try {
    const db = await mongoose.connect(MONGODB_URL);
    isConnected = db.connections[0].readyState === 1;
    console.log("Db connected ");
  } catch (error) {
    console.log("DB connection Failed ", error);
  }
}

export default dbConnect;



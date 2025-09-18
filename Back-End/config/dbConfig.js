import mongoose from 'mongoose';


const dbConnect = async() => {
    try {
        const res = await mongoose.connect(process.env.MONGODB_URI)
        console.log("Connected to MongoDB:", res.connection.host); 
    } catch (error) {
        console.error("MongoDB connection error:", error);
    }
}

export default dbConnect;
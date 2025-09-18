import mongoose from "mongoose";

const linkSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortUrl: { type: String, required: true, unique: true, index: true },
  clicks: { type: Number, default: 0, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User"},
  createdAt: { type: Date, default: Date.now }
});

const Link = mongoose.model("Link", linkSchema);
export default Link;

import mongoose from "mongoose";

const clickEventSchema = new mongoose.Schema({
  // A reference to the parent Link document
  linkId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Link",
    required: true,
  },
  // The timestamp of the click event
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
  },
  // Optional value-added fields for detailed analytics
  ipAddress: String,
  userAgent: String,
  referrer: String,   
});

// Add the compound index for efficient time-series lookups
clickEventSchema.index({ linkId: 1, timestamp: 1 });

const ClickEvent = mongoose.model("ClickEvent", clickEventSchema);

export default ClickEvent;
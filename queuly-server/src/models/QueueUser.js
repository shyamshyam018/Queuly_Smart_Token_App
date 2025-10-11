import mongoose from "mongoose";

// QueueUser.js
const queueUserSchema = new mongoose.Schema({
  queueId: { type: mongoose.Schema.Types.ObjectId, ref: "Queue", required: true },
  name: { type: String, default: "Anonymous" },
  contactEmail: String,
  contactPhone: String,
  purpose: String,
  tag: { type: String, required: true },
  token: { type: String, required: true },
  priority: { type: String, default: "normal" },
  notificationMode: { type: String, default: "call" },
  preferredStart: String,
  preferredEnd: String,
  completed: { type: Boolean, default: false },
  joinedAt: { type: Date, default: Date.now },
  order: { type: Number, default: 0 },
  // ✅ ADD THIS
  location: {
    latitude: Number,
    longitude: Number,
  },
});


export default mongoose.model("QueueUser", queueUserSchema);

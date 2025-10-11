import mongoose from "mongoose";

const queueUserSchema = new mongoose.Schema({
  queueId: { type: mongoose.Schema.Types.ObjectId, ref: "Queue", required: true },
  name: { type: String, default: "Anonymous" },
  contactEmail: { type: String },      
  contactPhone: { type: String },      
  purpose: { type: String },
  tag: { type: String, required: true },
  token: { type: String, required: true },
  priority: { type: String, default: "normal" },
  notificationMode: { type: String, default: "call" },
  preferredStart: { type: String },
  preferredEnd: { type: String },
  completed: { type: Boolean, default: false },
  joinedAt: { type: Date, default: Date.now },
  order: { type: Number, default: 0 },
});

export default mongoose.model("QueueUser", queueUserSchema);

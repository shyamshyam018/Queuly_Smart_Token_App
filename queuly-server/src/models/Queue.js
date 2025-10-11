import mongoose from "mongoose";

const queueSchema = new mongoose.Schema({
  queueName: { type: String, required: true },
  description: { type: String },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  avgTime: { type: Number, required: true },
  maxTokens: { type: Number, required: true },
  notifyType: { type: String, default: "call" },
  priority: { type: String, default: "normal" },
  qrValue: { type: String },

  location: {
    latitude: { type: Number },
    longitude: { type: Number },
    address: { type: String }, 
  },

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Queue", queueSchema);

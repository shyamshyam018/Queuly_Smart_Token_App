import mongoose from "mongoose";

const optimizedQueueSchema = new mongoose.Schema({
  queueId: { type: mongoose.Schema.Types.ObjectId, ref: "Queue", required: true },
  optimizedUsers: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "QueueUser" },
      tag: String,
      name: String,
      contact: String,
      purpose: String,
      notificationMode: String,
      preferredStart: String,
      preferredEnd: String,
      joinedAt: Date,
      priority: String,
      location: {
        latitude: Number,
        longitude: Number,
      },
      score: Number,
      order: Number,
    }
  ],
  generatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("OptimizedQueue", optimizedQueueSchema);

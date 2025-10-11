import mongoose from "mongoose";

const optimizedQueueSchema = new mongoose.Schema(
  {
    queueId: { type: mongoose.Schema.Types.ObjectId, ref: "Queue", required: true },
    optimizedUsers: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "QueueUser" },
        tag: String,
        score: Number,
        rank: Number,
      },
    ],
    generatedAt: { type: Date, default: Date.now },
  },
  { strict: true }
);

export default mongoose.model("OptimizedQueue", optimizedQueueSchema);

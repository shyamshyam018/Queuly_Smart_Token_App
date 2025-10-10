import express from "express";
import { createQueue, getQueues, getQueuesWithUsers } from "../controllers/queueController.js";
import Queue from "../models/Queue.js";
import QueueUser from "../models/QueueUser.js";

const router = express.Router();

router.post("/", createQueue);  
router.get("/", getQueues); 

// New route to fetch queues with users
router.get("/with-users", getQueuesWithUsers);

router.post("/:queueId/users", async (req, res) => {
  try {
    const { queueId } = req.params;
    const userData = req.body;

    // Check if queue exists
    const queue = await Queue.findById(queueId);
    if (!queue) return res.status(404).json({ message: "Queue not found" });

    // Create QueueUser with queueId reference
    const newUser = new QueueUser({ ...userData, queueId });
    await newUser.save();

    res.status(201).json({ message: "User added successfully", user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;

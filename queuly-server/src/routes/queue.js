import express from "express";
import { protect } from "../middleware/protect.js";
import { createQueue, getQueues, addUserToQueue, getQueueUsers, updateQueueUser } from "../controllers/queueController.js";

const router = express.Router();

// Admin routes
router.post("/", protect, createQueue);       // Create queue
router.get("/", protect, getQueues);         // Get all queues

// User routes
router.post("/user", addUserToQueue);        // Add user to queue
router.get("/:queueId/users", getQueueUsers); // Get users in queue
router.put("/user/:userId", updateQueueUser); // Update user info/status

export default router;

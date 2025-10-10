import express from "express";
import Queue from "../models/Queue.js";
import QueueUser from "../models/QueueUser.js";
import { createQueue, getQueues, getQueuesWithUsers } from "../controllers/queueController.js";

const router = express.Router();

// --- Admin Routes ---
router.post("/", createQueue);       // Create queue
router.get("/", getQueues);          // Get all queues
router.get("/with-users", getQueuesWithUsers); // Get all queues with users

// --- User / Public Routes ---

// Fetch user & queue by tag (frontend uses this)
router.get("/user/:tag", async (req, res) => {
  try {
    const { tag } = req.params;
    const user = await QueueUser.findOne({ tag });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const queue = await Queue.findById(user.queueId);
    if (!queue) return res.status(404).json({ success: false, message: "Queue not found" });

    res.json({ success: true, user, queue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Get queue details by ID
router.get("/:queueId", async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.queueId);
    if (!queue) return res.status(404).json({ success: false, message: "Queue not found" });
    res.json({ success: true, queue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get all users in a queue
router.get("/:queueId/users", async (req, res) => {
  try {
    const users = await QueueUser.find({ queueId: req.params.queueId });
    res.json({ success: true, users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get user by queueId and tag (optional)
router.get("/:queueId/users/tag/:tag", async (req, res) => {
  try {
    const { queueId, tag } = req.params;
    const user = await QueueUser.findOne({ queueId, tag });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Add user to queue
router.post("/:queueId/users", async (req, res) => {
  try {
    const { queueId } = req.params;
    const userData = req.body;

    const queue = await Queue.findById(queueId);
    if (!queue) return res.status(404).json({ success: false, message: "Queue not found" });

    const newUser = new QueueUser({ ...userData, queueId });
    await newUser.save();

    res.status(201).json({ success: true, message: "User added successfully", user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// PATCH user by tag
router.patch("/user/:tag", async (req, res) => {
  try {
    const { tag } = req.params;
    const update = req.body;

    const user = await QueueUser.findOneAndUpdate({ tag }, update, { new: true });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// DELETE user by tag
router.delete("/user/:tag", async (req, res) => {
  try {
    const { tag } = req.params;
    console.log("Deleting user with tag:", tag);

    const user = await QueueUser.findOne({ tag });
    if (!user) {
      console.log("No user found for tag:", tag);
      return res.status(404).json({ message: "User not found" });
    }

    await QueueUser.findOneAndDelete({ tag });
    console.log("User deleted:", user);

    res.status(200).json({ message: "User removed successfully" });
  } catch (err) {
    console.error("Error in DELETE /user/:tag:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


export default router;

import express from "express";
import Queue from "../models/Queue.js";
import OptimizedQueue from "../models/OptimisedQueue.js";
import QueueUser from "../models/QueueUser.js";
import { createQueue, getQueues, getQueuesWithUsers } from "../controllers/queueController.js";
import { sendSMS , makeCall  } from "../utils/notification.js";
import { generateOptimizedQueue } from "../utils/queuePrioritizer.js";



const router = express.Router();

// --- Admin Routes ---
router.post("/", createQueue);       // Create queue
router.get("/", getQueues);          // Get all queues
router.get("/with-users", getQueuesWithUsers); // Get all queues with users

// --- User / Public Routes ---
router.post("/:queueId/revert", async (req, res) => {
  try {
    const users = await QueueUser.find({ queueId: req.params.queueId });
    for (const user of users) {
      user.order = user.originalOrder;
      await user.save();
    }
    res.json({ success: true, message: "Queue reverted to original order." });
  } catch (err) {
    console.error("Revert error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});






// POST /api/queues/:queueId/optimize
router.post("/:queueId/optimize", async (req, res) => {
  try {
    const { queueId } = req.params;
    const { queueLocation } = req.body;
    const optimizedUsers = await generateOptimizedQueue(queueId, queueLocation);
    res.json({ success: true, optimizedUsers });
  } catch (err) {
    console.error("Optimization error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});





// PATCH queue by ID
router.patch("/:queueId", async (req, res) => {
  try {
    const updatedQueue = await Queue.findByIdAndUpdate(
      req.params.queueId,
      req.body,
      { new: true }
    );
    if (!updatedQueue)
      return res.status(404).json({ success: false, message: "Queue not found" });
    res.json({ success: true, queue: updatedQueue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to update queue" });
  }
});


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
    const users = await QueueUser.find({ queueId: req.params.queueId }).sort({ order: 1 });
    res.json({ success: true, users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Update user order (for drag-drop / manual reorder)
router.patch("/:queueId/users/reorder", async (req, res) => {
  try {
    const { queueId } = req.params;
    const { orderedUsers } = req.body; // expects [{ tag: 'TAG123', order: 1 }, { tag: 'TAG456', order: 2 }]

    for (const user of orderedUsers) {
      await QueueUser.findOneAndUpdate({ queueId, tag: user.tag }, { order: user.order });
    }

    res.json({ success: true, message: "User order updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to update user order", error: err.message });
  }
});

// Normalize queue user order (optional utility)
router.patch("/:queueId/users/normalize-order", async (req, res) => {
  try {
    const { queueId } = req.params;
    const users = await QueueUser.find({ queueId }).sort({ order: 1 });
    let i = 1;

    for (const user of users) {
      user.order = i++;
      await user.save();
    }

    res.json({ success: true, message: "User order normalized" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Normalization failed", error: err.message });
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

    // Find current max order in that queue
    const lastUser = await QueueUser.findOne({ queueId }).sort({ order: -1 });
    const nextOrder = lastUser ? lastUser.order + 1 : 1;

    const newUser = new QueueUser({ ...userData, queueId, order: nextOrder });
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


// DELETE /api/queues/:queueId
router.delete("/:queueId", async (req, res) => {
  try {
    const { queueId } = req.params;

    // Delete all users in this queue
    await QueueUser.deleteMany({ queueId });

    // Delete the queue itself
    const queue = await Queue.findByIdAndDelete(queueId);
    if (!queue) return res.status(404).json({ success: false, message: "Queue not found" });

    res.json({ success: true, message: "Queue and its users deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});



// Move user back (swap with next)
router.patch("/:queueId/users/:tag/move-back", async (req, res) => {
  try {
    const { queueId, tag } = req.params;
    const users = await QueueUser.find({ queueId }).sort({ order: 1 });
    const index = users.findIndex(u => u.tag === tag);
    if (index === -1) return res.status(404).json({ message: "User not found" });
    if (index === users.length - 1) return res.json({ message: "Already at end" });

    const currentUser = users[index];
    const nextUser = users[index + 1];

    [currentUser.order, nextUser.order] = [nextUser.order, currentUser.order];
    await currentUser.save();
    await nextUser.save();

    res.json({ message: "User moved back" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to move user back" });
  }
});

// Move user front (swap with previous)
router.patch("/:queueId/users/:tag/move-front", async (req, res) => {
  try {
    const { queueId, tag } = req.params;
    const users = await QueueUser.find({ queueId }).sort({ order: 1 });
    const index = users.findIndex(u => u.tag === tag);
    if (index <= 0) return res.json({ message: "Already at front" });

    const currentUser = users[index];
    const prevUser = users[index - 1];

    [currentUser.order, prevUser.order] = [prevUser.order, currentUser.order];
    await currentUser.save();
    await prevUser.save();

    res.json({ message: "User moved front" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to move user front" });
  }
});

// PATCH user by tag → update any fields (including mark complete)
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
    const user = await QueueUser.findOneAndDelete({ tag });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, message: "User removed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});





router.post("/user/:tag/notify", async (req, res) => {
  const { tag } = req.params;
  const { message, advanceMinutes } = req.body; 

  try {
    const user = await QueueUser.findOne({ tag });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const finalMessage = message || `⏰ Hi ${user.name}, your slot starts at ${user.preferredStart}`;

    // Immediate notification
    if (user.notificationMode === "call" || user.notificationMode === "both") {
      await makeCall({ to: user.contactPhone, message: finalMessage });
    }

    if (user.notificationMode === "text" || user.notificationMode === "both") {
      await sendSMS({ to: user.contactPhone, message: finalMessage });
    }

    // Optional advance reminder scheduling
    if (advanceMinutes && user.preferredStart) {
      const [hour, min] = user.preferredStart.split(":").map(Number);
      const notifyTime = new Date();
      notifyTime.setHours(hour, min - advanceMinutes, 0, 0);

      const delay = notifyTime - new Date();
      if (delay > 0) {
        setTimeout(async () => {
          const reminderMessage = `Reminder: Hi ${user.name}, your slot starts in ${advanceMinutes} minutes at ${user.preferredStart}`;
          if (user.notificationMode === "call" || user.notificationMode === "both") {
            await makeCall({ to: user.contactPhone, message: reminderMessage });
          }
          if (user.notificationMode === "text" || user.notificationMode === "both") {
            await sendSMS({ to: user.contactPhone, message: reminderMessage });
          }
        }, delay);
      }
    }

    res.status(200).json({ success: true, message: `User ${user.name} notified.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});





export default router;

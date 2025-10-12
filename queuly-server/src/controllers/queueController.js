import Queue from "../models/Queue.js";
import QueueUser from "../models/QueueUser.js";

// Create a new queue
export const createQueue = async (req, res) => {
  try {
    const queueData = req.body;
    const newQueue = new Queue(queueData);
    await newQueue.save();

    newQueue.qrValue = `${process.env.FRONTEND_URL}/join/${newQueue._id}`;
    await newQueue.save();

    res.status(201).json({ success: true, queue: newQueue });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to create queue", error });
  }
};


export const getQueueStats = async (req, res) => {
  try {
    const { queueId, userId } = req.params;

    // 1️⃣ Fetch queue
    const queue = await Queue.findById(queueId);
    if (!queue) {
      return res.status(404).json({ success: false, message: "Queue not found" });
    }

    // 2️⃣ Fetch active (not completed) users, sorted by `order`
    const users = await QueueUser.find({ queueId, completed: false }).sort({ order: 1 });

    if (!users || users.length === 0) {
      return res.json({
        success: true,
        stats: {
          peopleBefore: 0,
          avgWait: `${queue.avgTime || 5} min`,
          eta: "--:--",
        },
      });
    }

    // 3️⃣ Find the current user
    const currentIndex = users.findIndex(u => u._id.toString() === userId);
    if (currentIndex === -1) {
      return res.status(404).json({ success: false, message: "User not found in this queue" });
    }

    const currentUser = users[currentIndex];

    // 4️⃣ People before current user
    const peopleBefore = currentIndex;

    // 5️⃣ Average wait per person (default 5 minutes)
    const avgWait = queue.avgTime || 5;

    // 6️⃣ ETA calculation
    const etaMinutes = peopleBefore * avgWait;
    const eta = new Date(Date.now() + etaMinutes * 60000);
    const etaFormatted = eta.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // 7️⃣ Respond with stats
    return res.json({
      success: true,
      stats: {
        peopleBefore,
        avgWait: `${avgWait} min`,
        eta: etaFormatted,
      },
    });
  } catch (err) {
    console.error("Error calculating queue stats:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


// Get all queues
export const getQueues = async (req, res) => {
  try {
    const queues = await Queue.find();
    res.status(200).json({ success: true, queues });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch queues", error });
  }
};

// Add user to a queue
export const addUserToQueue = async (req, res) => {
  try {
    const { queueId, userData } = req.body;

    const token = `Q-${Math.floor(1000 + Math.random() * 9000)}`;
    const tag = `TAG-${Date.now().toString().slice(-6)}`;

    const newUser = await QueueUser.create({
      queueId,
      token,
      tag,
      ...userData,
    });

    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to add user", error });
  }
};

// Get users by queue
export const getQueueUsers = async (req, res) => {
  try {
    const { queueId } = req.params;
    const users = await QueueUser.find({ queueId });
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch users", error });
  }
};

// Update user status (complete / priority)
export const updateQueueUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;

    const updatedUser = await QueueUser.findByIdAndUpdate(userId, updateData, { new: true });
    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to update user", error });
  }
};


export const getQueuesWithUsers = async (req, res) => {
  try {
    const queues = await Queue.find();

    const queuesWithUsers = await Promise.all(
      queues.map(async (q) => {
        const users = await QueueUser.find({ queueId: q._id }).sort({ order: 1 });
        return { ...q.toObject(), users }; // attach users array to each queue
      })
    );

    res.status(200).json({ success: true, queues: queuesWithUsers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch queues with users", error });
  }
};

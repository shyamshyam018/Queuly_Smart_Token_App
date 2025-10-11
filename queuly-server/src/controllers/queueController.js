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

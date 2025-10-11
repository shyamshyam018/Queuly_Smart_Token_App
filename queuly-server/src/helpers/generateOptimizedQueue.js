import Queue from "../models/Queue.js";
import QueueUser from "../models/QueueUser.js";
import OptimizedQueue from "../models/OptimisedQueue.js";

// Simple scoring function
function calculateScore(user, queue, queueLocation) {
  let score = 0;

  // 1️⃣ Preferred start time — earlier = higher
  if (user.preferredStart) {
    const [hour, min] = user.preferredStart.split(":").map(Number);
    score += Math.max(0, 1000 - (hour * 60 + min));
  }

  // 2️⃣ Purpose weight
  const purposeWeights = { inquiry: 30, registration: 10, complaint: 40, service: 20 };
  score += purposeWeights[user.purpose] || 0;

  // 3️⃣ Priority weight
  const priorityBoost = { least: 0, normal: 20, high: 50 };
  score += priorityBoost[user.priority] || 0;

  // 4️⃣ Distance — only if both ends have valid location
  try {
    if (
      user.location &&
      typeof user.location.latitude === "number" &&
      typeof user.location.longitude === "number" &&
      queueLocation &&
      typeof queueLocation.latitude === "number" &&
      typeof queueLocation.longitude === "number"
    ) {
      const dist = getDistance(
        user.location.latitude,
        user.location.longitude,
        queueLocation.latitude,
        queueLocation.longitude
      );
      score += Math.max(0, 200 - dist);
    }
  } catch (err) {
    console.warn("Skipping distance scoring due to invalid location:", err.message);
  }

  return score;
}

// 🌍 Haversine distance calculator
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// 🧠 Main function to generate optimized queue
export async function generateOptimizedQueue(queueId, queueLocation) {
  const queue = await Queue.findById(queueId);
  if (!queue) throw new Error("Queue not found");

  const users = await QueueUser.find({ queueId, completed: false });
  if (!users.length) throw new Error("No active users found");

  const scoredUsers = users.map((u) => ({
    userId: u._id,
    tag: u.tag,
    name: u.name,
    contact: u.contactPhone || u.contactEmail || "",
    purpose: u.purpose,
    notificationMode: u.notificationMode,
    preferredStart: u.preferredStart,
    preferredEnd: u.preferredEnd,
    joinedAt: u.joinedAt,
    priority: u.priority,
    location: u.location,
    score: calculateScore(u, queue, queueLocation),
  }));

  // sort by score
  scoredUsers.sort((a, b) => b.score - a.score);
  const ranked = scoredUsers.map((u, i) => ({ ...u, order: i + 1 }));

  // ✅ Update QueueUser order persistently
  for (const user of ranked) {
    await QueueUser.updateOne({ _id: user.userId }, { order: user.order });
  }

  // ✅ Save optimized queue snapshot for record
  await OptimizedQueue.findOneAndUpdate(
    { queueId },
    { optimizedUsers: ranked, generatedAt: new Date() },
    { upsert: true, new: true }
  );

  return ranked;
}

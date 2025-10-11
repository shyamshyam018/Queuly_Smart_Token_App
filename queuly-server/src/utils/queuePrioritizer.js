import OptimizedQueue from "../models/OptimizedQueue.js";
import QueueUser from "../models/QueueUser.js";
import Queue from "../models/Queue.js";

/**
 * Calculate the priority score for each user
 */
function calculateScore(user, queue, queueLocation) {
  let score = 0;

  // ⏰ 1. Preferred start time (earlier = higher)
  if (user.preferredStart) {
    const [hour, min] = user.preferredStart.split(":").map(Number);
    const minutesFromStart = hour * 60 + min;
    score += Math.max(0, 1000 - minutesFromStart); // earlier = higher
  }

  // 💬 2. Purpose weighting
  const purposeWeights = {
    inquiry: 30,
    registration: 10,
    complaint: 40,
    service: 20,
  };
  score += purposeWeights[user.purpose] || 0;

  // ⚡ 3. Manual priority boost
  const priorityBoost = { least: 0, normal: 20, high: 50 };
  score += priorityBoost[user.priority] || 0;

  // 📍 4. Distance (closer = higher)
  if (user.location && queueLocation) {
    const dist = getDistance(
      user.location.latitude,
      user.location.longitude,
      queueLocation.lat,
      queueLocation.lng
    );
    score += Math.max(0, 200 - dist); // reduce points for far users
  }

  return score;
}

/**
 * Calculate Haversine distance (km)
 */
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Generate optimized queue
 */
export async function generateOptimizedQueue(queueId, queueLocation) {
  const queue = await Queue.findById(queueId);
  if (!queue) throw new Error("Queue not found");

  const users = await QueueUser.find({ queueId, completed: false });
  if (!users.length) throw new Error("No active users found");

  const scoredUsers = users.map((u) => ({
    userId: u._id,
    tag: u.tag,
    score: calculateScore(u, queue, queueLocation),
  }));

  // Sort by score descending
  scoredUsers.sort((a, b) => b.score - a.score);

  // Assign ranks
  const ranked = scoredUsers.map((u, i) => ({ ...u, rank: i + 1 }));

  // Save / overwrite optimized queue
  await OptimizedQueue.findOneAndUpdate(
    { queueId },
    { optimizedUsers: ranked, generatedAt: new Date() },
    { upsert: true, new: true }
  );

  return ranked;
}

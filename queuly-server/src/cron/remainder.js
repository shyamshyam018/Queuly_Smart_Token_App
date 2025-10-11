import cron from 'node-cron';
import QueueUser from "../models/QueueUser.js";
import { sendEmail, sendSMS } from "../utils/notification.js";

cron.schedule("* * * * *", async () => {
  const now = new Date();
  const users = await QueueUser.find({ preferredStart: { $exists: true }, completed: false });

  users.forEach(async (user) => {
    const [hour, min] = user.preferredStart.split(":").map(Number);
    const slotTime = new Date();
    slotTime.setHours(hour, min, 0, 0);

    const diffMinutes = Math.round((slotTime - now) / 60000);

    [5, 10, 30].forEach(async reminder => {
      if (diffMinutes === reminder) {
        const message = `Reminder: Hi ${user.name}, your slot is at ${user.preferredStart}`;
        if (user.notificationMode === "call" || user.notificationMode === "both") await sendSMS({ to: user.contactPhone, message });
        if (user.notificationMode === "text" || user.notificationMode === "both") await sendEmail({ to: user.contactEmail, subject: "Queue Reminder", text: message });
      }
    });
  });
});

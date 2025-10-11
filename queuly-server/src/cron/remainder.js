import cron from 'node-cron';
import QueueUser from "../models/QueueUser.js";
import { sendEmail, sendSMS } from "../utils/notification.js";




console.log("GMAIL_USER:", process.env.GMAIL_USER);
console.log("GMAIL_APP_PASS:", process.env.GMAIL_APP_PASS ? "loaded" : "missing");
console.log("TWILIO_SID:", process.env.TWILIO_SID ? "loaded" : "missing");
console.log("TWILIO_AUTH_TOKEN:", process.env.TWILIO_AUTH_TOKEN ? "loaded" : "missing");
console.log("TWILIO_PHONE:", process.env.TWILIO_PHONE ? "loaded" : "missing");


cron.schedule("* * * * *", async () => {
  const now = new Date();
  console.log("Cron running at:", now.toLocaleTimeString());

  const users = await QueueUser.find({ preferredStart: { $exists: true }, completed: false });
  console.log(`Found ${users.length} users with preferred slots.`);

  users.forEach(async (user) => {
    console.log("Processing user:", user.name, "tag:", user.tag);

    const [hour, min] = user.preferredStart.split(":").map(Number);
    const slotTime = new Date();
    slotTime.setHours(hour, min, 0, 0);

    const diffMinutes = Math.round((slotTime - now) / 60000);
    console.log(`User ${user.name} slot at ${user.preferredStart}, diffMinutes: ${diffMinutes}`);

    [5, 10, 30].forEach(async reminder => {
      if (diffMinutes === reminder) {
        const message = `Reminder: Hi ${user.name}, your slot is at ${user.preferredStart}`;
        console.log(`Sending ${reminder}-minute reminder to ${user.name}`);

        if (user.notificationMode === "call" || user.notificationMode === "both") {
          await sendSMS({ to: user.contactPhone, message });
        }
        if (user.notificationMode === "text" || user.notificationMode === "both") {
          await sendEmail({ to: user.contactEmail, subject: "Queue Reminder", text: message });
        }
      }
    });
  });
});


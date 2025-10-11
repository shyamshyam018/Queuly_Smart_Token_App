import twilio from "twilio";

// -------- TWILIO --------
const client = twilio(
  "AC004e280ec7366689d1e31b5392516d5f", // Twilio SID
  "c33309d1eaec41cab8b82c20cbc05979"  // Twilio Auth Token
);

// Send SMS
export const sendSMS = async ({ to, message }) => {
  if (!to) return console.warn("No phone number provided");
  try {
    const phone = to.startsWith("+") ? to : `+91${to}`;
    const msg = await client.messages.create({
      body: message,
      from: "+12294588307", 
      to: phone,
    });
    console.log("SMS sent:", msg.sid);
  } catch (err) {
    console.error("SMS error:", err);
  }
};

// Make a call
export const makeCall = async ({ to, message }) => {
  if (!to) return console.warn("No phone number provided for call");
  try {
    const phone = to.startsWith("+") ? to : `+91${to}`;
    const call = await client.calls.create({
      url: `http://twimlets.com/echo?Twiml=${encodeURIComponent(
        `<Response><Say>${message}</Say></Response>`
      )}`,
      from: "+12294588307", // your Twilio number
      to: phone,
    });
    console.log("Call initiated:", call.sid);
  } catch (err) {
    console.error("Call error:", err);
  }
};

import twilio from "twilio";
import express from 'express';


require('dotenv').config();
// -------- TWILIO --------
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Send SMS
export const sendSMS = async ({ to, message }) => {
  if (!to) return console.warn("No phone number provided");
  try {
    const phone = to.startsWith("+") ? to : `+91${to}`;
    const msg = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE, // use env variable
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
      from: process.env.TWILIO_PHONE, // use env variable
      to: phone,
    });
    console.log("Call initiated:", call.sid);
  } catch (err) {
    console.error("Call error:", err);
  }
};

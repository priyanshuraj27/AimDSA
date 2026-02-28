import express from "express";
import { Webhook } from "svix";
import { User } from "../models/user.models.js";
import { sendWelcomeEmail } from "../services/email.service.js";

const router = express.Router();

router.post("/clerk", async (req, res) => {
  const secret = process.env.CLERK_WEBHOOK_SECRET;

  let event;
  try {
    const wh = new Webhook(secret);
    event = wh.verify(req.body, {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });
  } catch (err) {
    return res.status(400).send("Invalid webhook");
  }

  // We only care about user.created
  if (event.type === "user.created") {
    const data = event.data;

    const emailObj = data.email_addresses.find(
      e => e.id === data.primary_email_address_id
    );
    const userEmail = emailObj?.email_address;
    const fullName = `${data.first_name || ""} ${data.last_name || ""}`.trim() || data.id;

    await User.create({
      username: data.id,                    // Clerk ID
      email: userEmail,
      fullName,
      password: "clerk_dummy",              // Clerk users can login with this
      isVerified: true,
    });

    if (userEmail) {
      sendWelcomeEmail(userEmail, fullName).catch((err) => console.error("Welcome email failed:", err?.message));
    }
  }

  // Always respond 200 to Clerk
  return res.status(200).json({ received: true });
});

export default router;

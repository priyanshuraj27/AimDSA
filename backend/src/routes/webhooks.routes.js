import express from "express";
import { Webhook } from "svix";

const router = express.Router();

router.post("/clerk", (req, res) => {
  const secret = process.env.CLERK_WEBHOOK_SECRET;

  if (!secret) {
    console.error("❌ Missing CLERK_WEBHOOK_SECRET");
    return res.status(500).send("Server misconfigured");
  }

  const payload = req.body;      // Buffer
  const headers = req.headers;

  let event;

  try {
    const wh = new Webhook(secret);
    event = wh.verify(payload, headers);
  } catch (err) {
    console.error(" Clerk webhook verification failed");
    return res.status(400).send("Invalid signature");
  }

  console.log("Clerk event verified:", event.type);

  // DO NOTHING ELSE YET
  res.status(200).json({ received: true });
});

export default router;

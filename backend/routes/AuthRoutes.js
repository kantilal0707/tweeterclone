import express from "express";
import { Router } from "express";
import User from "../models/User.js";

// Random password generator (only A-Z, a-z)
function generatePassword(length = 10) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let pass = "";
  for (let i = 0; i < length; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)];
  }
  return pass;
}

router.post("/forgot-password", async (req, res) => {
  const { email, phone } = req.body;

  if (!email && !phone) {
    return res.status(400).json({ message: "Email or phone required" });
  }

  const user = await User.findOne({ $or: [{ email }, { phone }] });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Check last request time (allow only once/day)
  const today = new Date();
  if (user.lastForgotRequest) {
    const diff =
      (today - new Date(user.lastForgotRequest)) / (1000 * 60 * 60 * 24);

    if (diff < 1) {
      return res.status(429).json({
        message: "You can request password reset only once a day",
      });
    }
  }

  // Generate new password
  const newPassword = generatePassword();

  user.password = newPassword;
  user.lastForgotRequest = today;
  await user.save();

  // You can send email or SMS here (dummy)
  console.log("New password:", newPassword);

  res.json({
    message: "New password generated",
    password: newPassword, // send in email/sms in real world
  });
});

module.exports = router;

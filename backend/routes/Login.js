import express from "express";
import nodemailer from "nodemailer";
import LoginHistory from "./models/LoginHistory.js";

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "yourgmail@gmail.com",
    pass: "yourpassword"
  }
});

const generateOTP = () => Math.floor(100000 + Math.random() * 900000);

router.post("/login", async (req, res) => {
  const { email, deviceInfo } = req.body;
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

  const { browser, os, device } = deviceInfo;

  let otpRequired = false;
  let isAllowed = true;

  // Rule: Mobile access only 10 AM - 1 PM
  if (device === "mobile") {
    const now = new Date();
    const hour = now.getHours();

    if (hour < 10 || hour > 13) {
      isAllowed = false;
    }
  }

  // Rule: Chrome → OTP required
  if (browser === "Chrome") {
    otpRequired = true;
  }

  // Rule: Edge → allowed directly
  if (browser === "Edge") {
    otpRequired = false;
  }

  let otp = null;

  if (otpRequired && isAllowed) {
    otp = generateOTP();

    await transporter.sendMail({
      from: "yourgmail@gmail.com",
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}`
    });
  }

  await LoginHistory.create({
    userEmail: email,
    browser,
    os,
    device,
    ip,
    isAllowed,
    otpVerified: !otpRequired,
  });

  return res.json({
    message: "Login attempt recorded",
    otpRequired,
    isAllowed,
    otp,
  });
});

export default router;

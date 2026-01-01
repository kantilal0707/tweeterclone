import express from "express";
import Stripe from "stripe";
import Subscription from "../modal/Subscription.js";
import nodemailer from "nodemailer";

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_KEY);

// PLAN DETAILS
const PLANS = {
  free: { price: 0, tweets: 1 },
  bronze: { price: 100, tweets: 3 },
  silver: { price: 300, tweets: 5 },
  gold: { price: 1000, tweets: Infinity },
};

function isPaymentAllowed() {
  const now = new Date();
  const hourIST = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kolkata"
    }).format(now)
  );

  return hourIST >= 10 && hourIST < 11;
}

// PAYMENT ROUTE
router.post("/create-subscription", async (req, res) => {
  try {
    const { plan, userId, email } = req.body;

    if (!isPaymentAllowed()) {
      return res.status(403).json({
        message: "Payments allowed only between 10 AM to 11 AM IST"
      });
    }

    const planData = PLANS[plan];
    if (!planData) return res.status(400).json({ message: "Invalid plan" });

    // Free plan → no payment
    if (planData.price === 0) {
      await Subscription.create({
        userId,
        plan,
        amount: 0,
        tweetsAllowed: planData.tweets,
        startDate: new Date(),
        endDate: null,
        paymentId: "FREE"
      });

      return res.json({ message: "Free plan activated" });
    }

    // Stripe payment
    const paymentIntent = await stripe.paymentIntents.create({
      amount: planData.price * 100,
      currency: "inr",
      description: `Subscription: ${plan}`,
      receipt_email: email,
    });

    // Save subscription
    const subscription = await Subscription.create({
      userId,
      plan,
      amount: planData.price,
      tweetsAllowed: planData.tweets,
      startDate: new Date(),
      endDate: null,
      paymentId: paymentIntent.id,
    });

    // Email
    sendInvoiceEmail(email, plan, planData.price, paymentIntent.id);

    res.json({
      message: "Payment initiated",
      clientSecret: paymentIntent.client_secret,
    });

  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;

// EMAIL SENDER
async function sendInvoiceEmail(email, plan, amount, paymentId) {
  let transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL,
    to: email,
    subject: "Subscription Invoice",
    html: `
      <h2>Your Subscription is Active</h2>
      <p>Plan: <b>${plan}</b></p>
      <p>Amount Paid: ₹${amount}</p>
      <p>Payment ID: ${paymentId}</p>
      <p>Thank you for purchasing the plan!</p>
    `
  });
}

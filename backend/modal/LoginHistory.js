import mongoose from "mongoose";

const LoginHistorySchema = new mongoose.Schema({
  userEmail: String,
  browser: String,
  os: String,
  device: String,
  ip: String,
  isAllowed: Boolean,
  otpVerified: Boolean,
  time: { type: Date, default: Date.now }
});

export default mongoose.model("LoginHistory", LoginHistorySchema);

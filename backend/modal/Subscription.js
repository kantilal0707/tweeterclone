import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
  userId: String,
  plan: String,
  amount: Number,
  tweetsAllowed: Number,
  startDate: Date,
  endDate: Date,
  paymentId: String
});

export default mongoose.model("Subscription", subscriptionSchema);

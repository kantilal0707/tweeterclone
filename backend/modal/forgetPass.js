const mongoose = require("mongoose");

const forgetpasswordSchema = new mongoose.Schema({
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: String,
  lastForgotRequest: Date, // to block more than 1 request/day
});

module.exports = mongoose.model("ForgetPassword", forgetpasswordSchema);

const OTPSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  target: String,           // 'email' or 'mobile'
  code: String,
  expiresAt: Date,
  used: { type: Boolean, default: false },
  requestedLanguage: String,
}, { timestamps: true });
const OTP = mongoose.model('OTP', OTPSchema);
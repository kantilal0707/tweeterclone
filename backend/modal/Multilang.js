const MultilangSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: String,
  mobile: String,           // E.164 format recommended: +911234567890
  language: { type: String, default: 'en' }, // en, es, hi, pt, zh, fr
  emailVerified: { type: Boolean, default: false },
  mobileVerified: { type: Boolean, default: false },
}, { timestamps: true });
const Multilang = mongoose.model('Multilang', MultilangSchema);
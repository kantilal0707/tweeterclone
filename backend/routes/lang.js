import { Router } from 'express';
import moment from 'moment';
import { User } from '../models/User';
import { Otp } from '../models/Otp';
import { sendEmailOtp } from '../utils/mailer';
import { sendSmsOtp } from '../utils/sms';

const router = Router();
const allowed = ['en','es','hi','pt','zh','fr'];
const OTP_TTL = Number(process.env.OTP_TTL_SECONDS || 300);

// helper
function generateOtp(len = 6) {
  let s = '';
  const d = '0123456789';
  for (let i=0;i<len;i++) s += d[Math.floor(Math.random()*d.length)];
  return s;
}

// request OTP
router.post('/request-otp', async (req, res) => {
  try {
    const { email, requestedLanguage } = req.body;
    if (!email || !requestedLanguage) return res.status(400).json({ error: 'email & requestedLanguage required' });
    if (!allowed.includes(requestedLanguage)) return res.status(400).json({ error: 'unsupported language' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'user not found' });

    const target = requestedLanguage === 'fr' ? 'email' : 'mobile';

    if (target === 'mobile' && (!user.mobile || !/^\+?[0-9]{7,15}$/.test(user.mobile))) {
      return res.status(400).json({ error: 'no valid mobile on file; update mobile first' });
    }

    const code = generateOtp(6);
    const otp = new Otp({
      userId: user._id,
      code,
      target,
      purpose: 'switch_language',
      meta: { requestedLanguage },
      used: false,
      expiresAt: moment().add(OTP_TTL, 'seconds').toDate()
    });
    await otp.save();

    if (target === 'email') {
      await sendEmailOtp(user.email, code, OTP_TTL);
      return res.json({ ok: true, method: 'email', message: 'OTP sent to email' });
    } else {
      await sendSmsOtp(!user.mobile, code, OTP_TTL);
      return res.json({ ok: true, method: 'sms', message: 'OTP sent to mobile' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ error: 'email & code required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'user not found' });

    const otp = await Otp.findOne({
      userId: user._id,
      code,
      purpose: 'switch_language',
      used: false,
      expiresAt: { $gt: new Date() }
    });
    if (!otp) return res.status(400).json({ error: 'invalid_or_expired_otp' });

    otp.used = true;
    await otp.save();

    // apply verification flag based on target
    if (otp.target === 'email') user.emailVerified = true;
    if (otp.target === 'mobile') user.mobileVerified = true;

    const requested = otp.meta?.requestedLanguage;
    if (typeof requested !== 'string' || !allowed.includes(requested)) {
      return res.status(400).json({ error: 'bad_requested_language' });
    }

    user.language = requested;
    await user.save();

    res.json({ ok: true, message: 'language switched', language: requested, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

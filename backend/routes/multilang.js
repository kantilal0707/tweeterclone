import { Router } from 'express';
import { User } from '../models/User';

const router = Router();

// upsert user
router.post('/upsert', async (req, res) => {
  try {
    const { email, name, mobile } = req.body;
    if (!email) return res.status(400).json({ error: 'email required' });
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { name, mobile } },
      { upsert: true, new: true }
    );
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// update mobile
router.post('/update-mobile', async (req, res) => {
  try {
    const { email, mobile } = req.body;
    if (!email || !mobile) return res.status(400).json({ error: 'email & mobile required' });
    if (!/^\+?[0-9]{7,15}$/.test(mobile)) return res.status(400).json({ error: 'invalid mobile format' });
    const user = await User.findOneAndUpdate({ email }, { mobile }, { new: true });
    if (!user) return res.status(404).json({ error: 'user not found' });
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

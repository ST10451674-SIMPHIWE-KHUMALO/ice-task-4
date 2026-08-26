const User = require('../models/User');
const { signToken } = require('../util/auth');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function signup(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'Username, email and password are required' });
    if (!emailPattern.test(email)) return res.status(400).json({ message: 'A valid email address is required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const user = await User.create({ username, email, password });
    res.status(201).json({ token: signToken(user), user });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: signToken(user), user });
  } catch (error) { next(error); }
}

module.exports = { signup, login };

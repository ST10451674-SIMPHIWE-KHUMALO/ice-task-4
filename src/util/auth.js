const jwt = require('jsonwebtoken');

function signToken(user) {
  return jwt.sign(
    { role: user.role },
    process.env.JWT_SECRET,
    { subject: user._id.toString(), expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

module.exports = { signToken };

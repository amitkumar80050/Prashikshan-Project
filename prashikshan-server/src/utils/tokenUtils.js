const crypto = require('crypto');

function generateRawToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

function hashToken(rawValue) {
  return crypto.createHash('sha256').update(rawValue).digest('hex');
}

function generateOtp(length = 6) {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i += 1) {
    otp += digits[crypto.randomInt(0, digits.length)];
  }
  return otp;
}

module.exports = { generateRawToken, hashToken, generateOtp };
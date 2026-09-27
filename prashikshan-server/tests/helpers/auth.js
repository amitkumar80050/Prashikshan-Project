const { signAccessToken } = require('../../src/utils/jwt');

exports.signAccessToken = (user) =>
  signAccessToken({ sub: user._id.toString(), role: user.role });

exports.authHeader = (user) => `Bearer ${exports.signAccessToken(user)}`;
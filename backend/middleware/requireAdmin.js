const jwt = require('jsonwebtoken');

module.exports = function requireAdmin(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const token = authorization.match(/^Bearer ([^\s]+)$/i)?.[1];

  if (!token) return res.status(401).json({ message: 'Admin sign-in required' });

  try {
    jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'unimanager',
      audience: 'unimanager-admin',
    });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }

  next();
};

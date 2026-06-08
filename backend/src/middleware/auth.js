const jwt = require('jsonwebtoken');

const guestUser = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'guest@local',
  role: 'user',
};

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    req.user = guestUser;
    return next();
  }
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    req.user = guestUser;
    next();
  }
};

const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  next();
};

module.exports = { authenticate, requireRole };

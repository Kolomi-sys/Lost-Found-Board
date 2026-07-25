/**
 * ==========================================================
 * File: middleware/auth.js
 * Web App: Lost & Found Board
 * Developer(s): Maryam Shawkat - Member 3, Backend
 * Description: JWT authentication middleware. Verifies the
 * Bearer token on protected routes and attaches { id, username }
 * to req.user so controllers know who is making the request.
 * ==========================================================
 */

const jwt = require('jsonwebtoken');

exports.requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Adjust field names here if your login route signs the token differently
    req.user = { id: decoded.id || decoded._id, username: decoded.username };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

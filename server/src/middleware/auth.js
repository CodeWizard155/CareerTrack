import jwt from 'jsonwebtoken';

// Accepts the JWT from the httpOnly "token" cookie or an "Authorization: Bearer" header.
function authenticateToken(req, res, next) {
  const header = req.header('Authorization');
  const token = (header?.startsWith('Bearer ') ? header.slice(7) : null) ?? req.cookies?.token;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }

  try {
    // Read the secret at request time so it is always loaded from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id };
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

export default authenticateToken;

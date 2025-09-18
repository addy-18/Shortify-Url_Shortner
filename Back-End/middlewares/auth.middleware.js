// auth.middleware.js
import { verifyAccessToken } from '../utils/jwtUtils.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  console.log(authHeader)
  console.log(token)
  if (!token) {
    req.user = null;
    console.log("Here")
    next();
    return
  }
  
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    console.log("There : " , req.user)
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};
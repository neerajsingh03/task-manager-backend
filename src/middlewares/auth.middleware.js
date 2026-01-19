import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { isTokenBlacklisted } from '../services/auth.service.js';
import { sendError } from '../utils/response.js';

export const protect = async (req, res, next) => {
  try {
    //Get token from header
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return sendError(res, {
        statusCode: 401,
        message: 'Access denied. No token provided'
      });
    }

    //Check if token is blacklisted (LOGOUT CHECK)
    const isBlacklisted = await isTokenBlacklisted(token);
    if (isBlacklisted) {
      return sendError(res, {
        statusCode: 401,
        message: 'Token has been invalidated. Please login again'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user still exists
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, {
        statusCode: 401,
        message: 'User no longer exists'
      });
    }

    // Attach user to request
    req.user = {
      _id: user._id,
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid token'
    });
  }
};
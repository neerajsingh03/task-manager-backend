import User from '../models/user.model.js';
import Token from '../models/token.model.js';
import { generateToken } from '../utils/jwt.js';
import jwt from 'jsonwebtoken';
//   Register user
 
export const registerUser = async ({ username, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    const error = new Error('User already exists with this email');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    username,
    email,
    password
  });

  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role
  };
};


// Login user

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken({
    id: user._id,
    role: user.role
  });

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role
    }
  };
};
// Logout User (Blacklist Token)
export const logoutUser = async (token, userId) => {
  // Decode token to get expiry
  const decoded = jwt.decode(token);

  // Add token to blacklist
  await Token.create({
    token,
    userId,
    expiresAt: new Date(decoded.exp * 1000)
  });

  return { success: true };
};

// Check if Token is Blacklisted
export const isTokenBlacklisted = async (token) => {
  const blacklistedToken = await Token.findOne({ token });
  return !!blacklistedToken;
};



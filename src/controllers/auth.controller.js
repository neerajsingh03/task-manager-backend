import * as response from '../utils/response.js';
import * as authService from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);

    response.sendSuccess(res, {
      statusCode: 201,
      message: 'User registered successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);

    response.sendSuccess(res, {
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    next(error);
  }
};
export const logout = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      response.sendError(res, {
        statusCode: 400,
        message: 'No token provided'
      });
    }
    await authService.logoutUser(token, req.user.id);
    response.sendSuccess(res, {
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};
import User from "../models/user.model.js";
import { sendSuccess } from "../utils/response.js";

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    sendSuccess(res, {
      message: "Profile fetched successfully",
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

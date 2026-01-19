import { sendError } from "../utils/response.js";

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return sendError(res, {
        statusCode: 403,
        message: "Access denied",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};

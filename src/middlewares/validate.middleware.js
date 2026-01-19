import { sendError } from '../utils/response.js';

//Validate Request Body
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors
    });
  }

  req.body = value;
  next();
};


export const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid query parameters',
      errors
    });
  }

  req.validQuery = value;
  next();
};


// Validate URL Parameters
export const validateParams = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.params, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid URL parameters',
      errors
    });
  }

  req.validParams = value;
  next();
};
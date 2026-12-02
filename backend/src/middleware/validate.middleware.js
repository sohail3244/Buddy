
const formatValidationErrors = (issues) => {
  return issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
};

// Validate request body
export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: formatValidationErrors(result.error.issues),
      });
    }

    req.body = result.data;
    next();
  };
};

// Validate query parameters
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Query validation failed",
        errors: formatValidationErrors(result.error.issues),
      });
    }

    req.validatedQuery = result.data;
    next();
  };
};

// Validate route parameters
export const validateParams = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Parameter validation failed",
        errors: formatValidationErrors(result.error.issues),
      });
    }

    req.validatedParams = result.data;
    next();
  };
};

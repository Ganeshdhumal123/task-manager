const { body, validationResult } = require('express-validator');

/**
 * Shared validation rules for optional task fields.
 */
const optionalFieldRules = [
  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be Low, Medium, or High'),

  body('status')
    .optional()
    .isIn(['Pending', 'Completed'])
    .withMessage('Status must be Pending or Completed'),

  // Empty string or null means "no due date"
  body('dueDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Due date must be a valid date (YYYY-MM-DD)'),
];

/**
 * Validation rules for creating a new task (title is required).
 */
const createTaskRules = [
  body('title')
    .exists({ checkNull: true })
    .withMessage('Title is required')
    .isString()
    .withMessage('Title must be text')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  ...optionalFieldRules,
];

/**
 * Validation rules for updating an existing task.
 * Fields are optional so partial updates (like toggling status) also work,
 * while invalid values (like an empty title) are still rejected.
 */
const updateTaskRules = [
  body('title')
    .optional()
    .isString()
    .withMessage('Title must be text')
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  ...optionalFieldRules,
];

/**
 * Checks express-validator results and forwards a 400 error to errorMiddleware.
 */
const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  const error = new Error(errors[0].message);
  error.statusCode = 400;
  error.errors = errors;
  return next(error);
};

module.exports = {
  createTaskRules,
  updateTaskRules,
  handleValidationErrors,
};

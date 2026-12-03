/**
 * Zod request validation middleware.
 * Replaces `req[source]` with the parsed (coerced/trimmed) value on success.
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    req[source] = parsed;
    next();
  } catch (err) {
    next(err); // ZodError → errorHandler → 400 VALIDATION_ERROR
  }
};

module.exports = { validate };

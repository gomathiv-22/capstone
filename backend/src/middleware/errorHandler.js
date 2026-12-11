import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";
export default (err, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors;
  if (err.code === 11000) { status = 409; message = "A record with this value already exists"; }
  if (err.name === "ValidationError") {
    status = 400; message = "Database validation failed";
    errors = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  }
  if (err.name === "CastError") { status = 400; message = "Invalid resource identifier"; }
  if (err instanceof SyntaxError && err.status === 400) { status = 400; message = "Invalid JSON request body"; }
  if (!(err instanceof ApiError) && status === 500) console.error(err);
  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (env.NODE_ENV === "development" && status === 500) body.stack = err.stack;
  res.status(status).json(body);
};

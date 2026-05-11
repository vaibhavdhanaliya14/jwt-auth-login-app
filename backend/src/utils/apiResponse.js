/**
 * Consistent JSON shape for the API layer.
 * { success, message?, data?, errors? }
 */
export function sendSuccess(res, status = 200, message, data = null) {
  const body = { success: true };
  if (message) body.message = message;
  if (data !== null && data !== undefined) body.data = data;
  return res.status(status).json(body);
}

export function sendError(res, status, message, errors = undefined) {
  const body = { success: false, message };
  if (errors?.length) body.errors = errors;
  return res.status(status).json(body);
}

/** Standard success/fail JSON envelopes used by all controllers. */
function success(res, data = null, meta = null, status = 200) {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function fail(res, message, status = 400, code = 'BAD_REQUEST', details = null) {
  const body = { success: false, error: { message, code } };
  if (details) body.error.details = details;
  return res.status(status).json(body);
}

module.exports = { success, fail };

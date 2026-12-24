const rateLimit = require("express-rate-limit");

// One helper for all limiters: max requests per minute, then a
// fixed message. Only the number and message change per route.
function makeLimiter(max, message) {
  return rateLimit({
    windowMs: 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message,
  });
}

const authLimiter = makeLimiter(10, {
  success: false,
  msg: "Too many attempts. Please try again in a minute.",
});

const executionLimiter = makeLimiter(10, {
  success: false,
  type: "api_error",
  output: "Too many execution requests. Please slow down.",
});

const aiLimiter = makeLimiter(6, {
  success: false,
  msg: "Too many AI requests. Please slow down.",
});

module.exports = { authLimiter, executionLimiter, aiLimiter };

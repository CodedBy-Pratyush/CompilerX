const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middleware/authMiddleware");
const {
  getProblems,
  getProblemDetail,
  runProblem,
  submitProblem,
  getFeedback,
} = require("../controllers/dsaController");

// DSA Practice is only for logged-in users, same as Projects.
router.use(authMiddleware);

router.get("/problems", getProblems);
router.get("/problems/:slug", getProblemDetail);
router.post("/problems/:slug/run", runProblem);
router.post("/problems/:slug/submit", submitProblem);
router.post("/problems/:slug/feedback", getFeedback);

module.exports = router;

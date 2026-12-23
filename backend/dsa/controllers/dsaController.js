// DSA Practice controllers. Every route needs a logged-in user
// (see dsaRoutes.js). Problems come from seed data, submissions
// are saved in MongoDB.

const { PROBLEMS, getProblem } = require("../data/problems");
const Submission = require("../models/submissionModel");
const { DSA_LANGUAGES, getStarterCode } = require("../services/driverGenerator");
const { judgeTests, runCustomInput } = require("../services/judgeService");
const { getAiFeedback } = require("../services/aiFeedbackService");

// Simple streak: how many days in a row (ending today or yesterday)
// the user got at least one Accepted submission.
function calculateStreak(acceptedDates) {
  const days = new Set(
    acceptedDates.map((date) => new Date(date).toDateString())
  );
  let streak = 0;
  const day = new Date();
  // If nothing solved today yet, streak can still count from yesterday.
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);
  while (days.has(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

// GET /dsa/problems - list with solved status + stats for this user.
async function getProblems(req, res) {
  try {
    const submissions = await Submission.find({ user: req.user.id })
      .select("problemSlug verdict createdAt")
      .lean();

    const solvedSlugs = new Set(
      submissions.filter((s) => s.verdict === "Accepted").map((s) => s.problemSlug)
    );
    const attemptedSlugs = new Set(submissions.map((s) => s.problemSlug));

    const problems = PROBLEMS.map((problem) => ({
      slug: problem.slug,
      title: problem.title,
      topic: problem.topic,
      difficulty: problem.difficulty,
      solved: solvedSlugs.has(problem.slug),
      attempted: attemptedSlugs.has(problem.slug),
    }));

    const stats = {
      total: PROBLEMS.length,
      solved: problems.filter((p) => p.solved).length,
      easySolved: problems.filter((p) => p.solved && p.difficulty === "Easy").length,
      mediumSolved: problems.filter((p) => p.solved && p.difficulty === "Medium").length,
      hardSolved: problems.filter((p) => p.solved && p.difficulty === "Hard").length,
      streak: calculateStreak(
        submissions.filter((s) => s.verdict === "Accepted").map((s) => s.createdAt)
      ),
    };

    return res.json({ success: true, problems, stats });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, msg: "Could not load problems" });
  }
}

// GET /dsa/problems/:slug - one problem with starter code for every
// language and this user's past submissions. Hidden tests stay hidden.
async function getProblemDetail(req, res) {
  try {
    const problem = getProblem(req.params.slug);
    if (!problem) {
      return res.status(404).json({ success: false, msg: "Problem not found" });
    }

    const starterCode = {};
    for (const language of DSA_LANGUAGES) {
      starterCode[language] = getStarterCode(language, problem.spec);
    }

    const submissions = await Submission.find({
      user: req.user.id,
      problemSlug: problem.slug,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("language verdict passed total createdAt")
      .lean();

    return res.json({
      success: true,
      problem: {
        slug: problem.slug,
        title: problem.title,
        topic: problem.topic,
        difficulty: problem.difficulty,
        statement: problem.statement,
        constraints: problem.constraints,
        hint: problem.hint,
        link: problem.link,
        spec: problem.spec,
        examples: problem.tests.filter((test) => !test.hidden),
        starterCode,
        languages: DSA_LANGUAGES,
      },
      submissions,
      solved: submissions.some((s) => s.verdict === "Accepted"),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, msg: "Could not load problem" });
  }
}

// Shared check for run / submit / feedback requests.
function readCodeRequest(req, res) {
  const problem = getProblem(req.params.slug);
  if (!problem) {
    res.status(404).json({ success: false, msg: "Problem not found" });
    return null;
  }
  const { language, code } = req.body || {};
  if (!DSA_LANGUAGES.includes(language) || typeof code !== "string" || !code.trim()) {
    res.status(400).json({ success: false, msg: "Language and code are required" });
    return null;
  }
  return { problem, language, code };
}

// POST /dsa/problems/:slug/run - run example tests, plus the user's
// custom input if they gave one. No submission is saved.
async function runProblem(req, res) {
  try {
    const request = readCodeRequest(req, res);
    if (!request) return;
    const { problem, language, code } = request;

    const examples = problem.tests.filter((test) => !test.hidden);
    const result = await judgeTests({ problem, language, code, tests: examples });

    let custom = null;
    if (Array.isArray(req.body.customArgs)) {
      custom = await runCustomInput({
        problem,
        language,
        code,
        args: req.body.customArgs,
      });
    }

    return res.json({
      success: true,
      verdict: result.verdict,
      passed: result.passed,
      total: result.total,
      results: result.results.map((r, i) => ({
        ...r,
        args: examples[i].args,
        expected: examples[i].expected,
      })),
      custom,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, msg: "Could not run your code" });
  }
}

// POST /dsa/problems/:slug/submit - judge all tests (visible + hidden),
// save the submission, return the verdict. Hidden test inputs and
// expected outputs are never sent to the frontend.
async function submitProblem(req, res) {
  try {
    const request = readCodeRequest(req, res);
    if (!request) return;
    const { problem, language, code } = request;

    const result = await judgeTests({
      problem,
      language,
      code,
      tests: problem.tests,
    });

    await Submission.create({
      user: req.user.id,
      problemSlug: problem.slug,
      language,
      code,
      verdict: result.verdict,
      passed: result.passed,
      total: result.total,
    });

    return res.json({
      success: true,
      verdict: result.verdict,
      passed: result.passed,
      total: result.total,
      failedIndex: result.failedIndex,
      results: result.results.map((r, i) =>
        problem.tests[i].hidden
          ? { passed: r.passed, verdict: r.verdict, hidden: true }
          : { ...r, args: problem.tests[i].args, expected: problem.tests[i].expected, hidden: false }
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, msg: "Could not submit your code" });
  }
}

// POST /dsa/problems/:slug/feedback - AI mentor feedback after submit.
// Separate call so the verdict shows first and AI loads after it.
async function getFeedback(req, res) {
  try {
    const request = readCodeRequest(req, res);
    if (!request) return;
    const { problem, language, code } = request;

    const feedback = await getAiFeedback({
      problem,
      language,
      code,
      verdict: req.body.verdict || "",
    });

    return res.json({ success: true, feedback });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, msg: "Could not get AI feedback" });
  }
}

module.exports = { getProblems, getProblemDetail, runProblem, submitProblem, getFeedback };

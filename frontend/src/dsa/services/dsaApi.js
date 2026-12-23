// All DSA Practice backend calls in one place.
// Uses the same apiFetch helper as the rest of the app
// (cookies are sent automatically for login).

import { apiFetch } from "../../helper";

export async function getProblems() {
  return apiFetch("/dsa/problems");
}

export async function getProblem(slug) {
  return apiFetch(`/dsa/problems/${slug}`);
}

export async function runProblem(slug, language, code, customArgs) {
  return apiFetch(`/dsa/problems/${slug}/run`, {
    method: "POST",
    body: JSON.stringify({ language, code, customArgs }),
  });
}

export async function submitProblem(slug, language, code) {
  return apiFetch(`/dsa/problems/${slug}/submit`, {
    method: "POST",
    body: JSON.stringify({ language, code }),
  });
}

export async function getAiFeedback(slug, language, code, verdict) {
  return apiFetch(`/dsa/problems/${slug}/feedback`, {
    method: "POST",
    body: JSON.stringify({ language, code, verdict }),
  });
}

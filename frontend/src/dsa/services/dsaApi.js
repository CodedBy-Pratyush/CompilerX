// All DSA Practice backend calls in one place.
// Uses the same apiFetch helper as the rest of the app
// (cookies are sent automatically for login).
import { apiFetch } from "../../helper";

function post(path, body) {
  return apiFetch(path, { method: "POST", body: JSON.stringify(body) });
}

export function getProblems() {
  return apiFetch("/dsa/problems");
}

export function getProblem(slug) {
  return apiFetch(`/dsa/problems/${slug}`);
}

export function runProblem(slug, language, code, customArgs) {
  return post(`/dsa/problems/${slug}/run`, { language, code, customArgs });
}

export function submitProblem(slug, language, code) {
  return post(`/dsa/problems/${slug}/submit`, { language, code });
}

export function getAiFeedback(slug, language, code, verdict) {
  return post(`/dsa/problems/${slug}/feedback`, { language, code, verdict });
}

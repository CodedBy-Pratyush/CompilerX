export const api_base_url = import.meta.env.VITE_API_BASE_URL;

// One helper for every backend call: cookies are sent automatically
// (login session), body is JSON. Returns { ok, status, data }.
export async function apiFetch(path, options = {}) {
  const res = await fetch(api_base_url + path, {
    mode: "cors",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

// Monaco editor colours to match the black UI.
// Used by both the main Editor page and the DSA Problem page.
export function setEditorTheme(monaco) {
  monaco.editor.defineTheme("compilex-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0a0a0a",
      "editorLineNumber.foreground": "#55575a",
      "editorLineNumber.activeForeground": "#a3a3a3",
      "editor.lineHighlightBackground": "#141516",
    },
  });
}

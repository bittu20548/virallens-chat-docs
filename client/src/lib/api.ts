export const API_URL = "https://virallens-chat-docs-1.onrender.com";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export async function api(path: string, options: any = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  return res;
}

// Auth
export async function signup(email: string, password: string) {
  return api("/api/auth/signup", { method: "POST", body: JSON.stringify({ email, password }) });
}
export async function login(email: string, password: string) {
  return api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}
export const register = signup;

// Upload - THIS WAS MISSING, THIS FIXES BUILD
export async function uploadFile(file: File) {
  const token = getToken();
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_URL}/api/documents/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  return res;
}
// Alias if page.tsx uses 'upload' name
export const upload = uploadFile;

// Documents
export async function getDocuments() {
  return api("/api/documents");
}
export async function getDocument(id: string) {
  return api(`/api/documents/${id}`);
}

// Chat
export async function sendChat(documentId: string, question: string) {
  return api("/api/chat", { method: "POST", body: JSON.stringify({ documentId, question }) });
}
export const chatWithDocument = sendChat;
export const chat = sendChat;

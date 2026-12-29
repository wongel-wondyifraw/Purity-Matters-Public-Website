import { AnonymousQuestion, QuestionStatusUpdate } from "@/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API ||
  "http://localhost:3001"
).replace(/\/+$/, "");

// Bound network waits so a stalled connection cannot hold a page in loading state forever.
async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("The request took too long. Check your connection and try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function submitAnonymousQuestion(
  question: string,
  category: string = "General Inquiry"
): Promise<AnonymousQuestion> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/questions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question, category }),
  });

  if (!res.ok) {
    let msg = "Could not submit question";
    try {
      const err = await res.json();
      msg = err.message || msg;
    } catch {}
    throw new Error(msg);
  }

  return res.json();
}

export async function fetchPublicAnswers(): Promise<AnonymousQuestion[]> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/questions/public`);
  if (!res.ok) throw new Error(`The questions API returned status ${res.status}.`);

  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("The questions API returned an unexpected response.");
  return data;
}

export async function fetchMyQuestionsStatus(
  ids: number[]
): Promise<QuestionStatusUpdate[]> {
  if (!ids || ids.length === 0) return [];

  const res = await fetchWithTimeout(`${API_BASE_URL}/questions/my-status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ids }),
  });

  if (!res.ok) throw new Error(`Failed to load question status: ${res.status}`);

  return res.json();
}

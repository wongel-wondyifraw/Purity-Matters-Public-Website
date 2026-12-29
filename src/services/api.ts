import { AnonymousQuestion, QuestionStatusUpdate } from "@/types";
import { DEFAULT_PUBLIC_QUESTIONS } from "@/lib/defaultQuestions";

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

export async function fetchPublicWisdomQuestions(
  category?: string,
  search?: string
): Promise<{ questions: AnonymousQuestion[]; usedFallback: boolean }> {
  const params = new URLSearchParams();
  if (category && category !== "all") params.append("category", category);
  if (search && search.trim()) params.append("search", search.trim());

  const url = `${API_BASE_URL}/questions/public${
    params.toString() ? `?${params.toString()}` : ""
  }`;

  try {
    const res = await fetchWithTimeout(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return { questions: data, usedFallback: false };
      }
      if (Array.isArray(data)) return { questions: [], usedFallback: false };
      throw new Error("The questions API returned an unexpected response.");
    }
    if (!res.ok) {
      throw new Error(`The questions API returned status ${res.status}.`);
    }
  } catch (err) {
    console.warn("Could not fetch questions from server, using curated wisdom questions:", err);
  }

  // Graceful fallback to default curated questions
  let results = [...DEFAULT_PUBLIC_QUESTIONS];
  if (category && category !== "all") {
    results = results.filter((q) => q.category.toLowerCase() === category.toLowerCase());
  }
  if (search && search.trim()) {
    const s = search.toLowerCase().trim();
    results = results.filter(
      (q) => q.question.toLowerCase().includes(s) || (q.answer && q.answer.toLowerCase().includes(s))
    );
  }
  return { questions: results, usedFallback: true };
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

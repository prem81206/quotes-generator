// API client for the Quantum Quotes Flask backend.
// Falls back to in-memory mock data when the backend is unreachable so the
// UI still works during local frontend development.

export interface Quote {
  id: number;
  quote: string;
  author: string;
  created_at: string; // ISO
}

const API_URL =
  (import.meta as any).env?.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000";

let usingMock = false;
export const isUsingMock = () => usingMock;

const MOCK_POOL: Array<Pick<Quote, "quote" | "author">> = [
  { quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { quote: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { quote: "Stay hungry, stay foolish.", author: "Steve Jobs" },
  { quote: "What we think, we become.", author: "Buddha" },
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
  { quote: "Imagination is more important than knowledge.", author: "Albert Einstein" },
];
const mockHistory: Quote[] = [];
let mockId = 1;

async function tryFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function generateQuote(): Promise<Quote> {
  try {
    const q = await tryFetch<Quote>("/quote");
    usingMock = false;
    return q;
  } catch {
    usingMock = true;
    const pick = MOCK_POOL[Math.floor(Math.random() * MOCK_POOL.length)];
    const q: Quote = {
      id: mockId++,
      quote: pick.quote,
      author: pick.author,
      created_at: new Date().toISOString(),
    };
    mockHistory.unshift(q);
    return q;
  }
}

export async function fetchHistory(): Promise<Quote[]> {
  try {
    const data = await tryFetch<Quote[]>("/history");
    usingMock = false;
    return data;
  } catch {
    usingMock = true;
    return [...mockHistory];
  }
}

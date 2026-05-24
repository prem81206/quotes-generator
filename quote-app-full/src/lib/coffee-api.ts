// Coffee API client. Talks to the Flask backend at VITE_API_URL
// (defaults to http://localhost:5000). If the backend is unreachable
// — e.g. inside the Lovable preview where Python isn't running —
// it falls back to in-memory mock data so the UI still works.

export type Coffee = {
  id: number;
  name: string;
  description: string;
  image_url: string;
  votes: number;
};

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:5000";

const MOCK: Coffee[] = [
  {
    id: 1,
    name: "Espresso",
    description: "Bold, concentrated shot with a thick golden crema.",
    image_url:
      "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=800&q=80",
    votes: 12,
  },
  {
    id: 2,
    name: "Cappuccino",
    description: "Espresso topped with steamed milk and airy foam.",
    image_url:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=800&q=80",
    votes: 8,
  },
  {
    id: 3,
    name: "Latte",
    description: "Smooth espresso blended with silky steamed milk.",
    image_url:
      "https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=800&q=80",
    votes: 15,
  },
  {
    id: 4,
    name: "Mocha",
    description: "Rich chocolate meets espresso under a cloud of foam.",
    image_url:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&q=80",
    votes: 6,
  },
  {
    id: 5,
    name: "Cold Brew",
    description: "Slow-steeped 18 hours for a smooth, low-acid finish.",
    image_url:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=800&q=80",
    votes: 20,
  },
  {
    id: 6,
    name: "Flat White",
    description: "Velvety microfoam over a double ristretto shot.",
    image_url:
      "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&q=80",
    votes: 9,
  },
];

let mockState: Coffee[] | null = null;
let usingMock = false;

export const isUsingMock = () => usingMock;

export async function fetchCoffees(): Promise<Coffee[]> {
  try {
    const res = await fetch(`${API_URL}/items`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    usingMock = false;
    return (await res.json()) as Coffee[];
  } catch {
    usingMock = true;
    if (!mockState) mockState = MOCK.map((c) => ({ ...c }));
    return mockState.map((c) => ({ ...c }));
  }
}

export async function voteCoffee(id: number): Promise<Coffee> {
  if (usingMock) {
    const c = mockState!.find((x) => x.id === id)!;
    c.votes += 1;
    return { ...c };
  }
  const res = await fetch(`${API_URL}/vote/${id}`, { method: "POST" });
  if (!res.ok) throw new Error(`Vote failed (${res.status})`);
  return (await res.json()) as Coffee;
}

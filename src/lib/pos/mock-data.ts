export type BilliardTable = { id: number; name: string; rate: number; kind: string; number?: number };
export type Session = { id: string; tableId: number; elapsed: number; anchoredAt: number; customer: string; rate?: number };
export type PaymentMethod = "Bank app" | "Cash" | "Card";
export type Transaction = { id: string; tableId: number; customer: string; amount: number; method: PaymentMethod; at: number };
export const paymentMethods: PaymentMethod[] = ["Bank app", "Cash", "Card"];
export const initialTables: BilliardTable[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1, name: "Table " + String(i + 1).padStart(2, "0"),
  rate: 15000, kind: i < 4 ? "Pool" : "Premium pool",
}));
export const initialSessions: Session[] = [
  { id: "s1", tableId: 2, elapsed: 48 * 60 + 12, anchoredAt: 0, customer: "Walk-in" },
  { id: "s2", tableId: 5, elapsed: 32 * 60 + 45, anchoredAt: 0, customer: "Temuulen B." },
  { id: "s3", tableId: 7, elapsed: 71 * 60 + 8, anchoredAt: 0, customer: "Walk-in" },
];
export const initialTransactions: Transaction[] = [
  { id: "TX-1048", tableId: 3, customer: "Walk-in", amount: 240000, method: "Bank app", at: -8 },
  { id: "TX-1047", tableId: 1, customer: "Anu D.", amount: 180000, method: "Card", at: -24 },
  { id: "TX-1046", tableId: 6, customer: "Walk-in", amount: 216000, method: "Cash", at: -42 },
  { id: "TX-1045", tableId: 4, customer: "Bilegt T.", amount: 168000, method: "Bank app", at: -65 },
  { id: "TX-1044", tableId: 8, customer: "Walk-in", amount: 300000, method: "Bank app", at: -91 },
  { id: "TX-1043", tableId: 3, customer: "Walk-in", amount: 180000, method: "Cash", at: -120 },
];
export const weeklyRevenue = [740000, 920000, 810000, 1080000, 960000, 1150000];
export const customers = [
  { name: "Temuulen B.", visits: 12, spent: 1860000, last: "Today" },
  { name: "Anu D.", visits: 8, spent: 1240000, last: "Today" },
  { name: "Bilegt T.", visits: 6, spent: 920000, last: "Today" },
  { name: "Nomin E.", visits: 4, spent: 560000, last: "Yesterday" },
];
export const staff = [
  { name: "Bat-Erdene", role: "Manager", shift: "On shift" },
  { name: "Saruul B.", role: "Cashier", shift: "On shift" },
  { name: "Enkh A.", role: "Cashier", shift: "Off shift" },
];
export const money = (value: number) => new Intl.NumberFormat("en-US").format(Math.round(value)) + " ₮";
export const elapsedSeconds = (session: Session, now: number) =>
  session.elapsed + (session.anchoredAt && now ? Math.max(0, Math.floor((now - session.anchoredAt) / 1000)) : 0);
export const sessionCost = (session: Session, table: BilliardTable, now: number) =>
  Math.ceil((elapsedSeconds(session, now) * (session.rate ?? table.rate) / 3600) / 1000) * 1000;
export const duration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  const s = seconds % 60;
  return [h, m, s].map(n => String(n).padStart(2, "0")).join(":");
};

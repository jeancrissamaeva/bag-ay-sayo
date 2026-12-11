export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  createdAt: string;
}

export interface OrderItemSnapshot {
  name: string;
  quantity: number;
  price: number;
  variant?: string;
  monogram?: string;
}

export interface CompletedOrder {
  orderNumber: string;
  trackingCode: string;
  createdAt: string;
  checkoutMode: 'account' | 'guest';
  customerName: string;
  contactNumber: string;
  email: string;
  fulfillment: 'delivery' | 'pickup';
  pickupBoutique?: string;
  deliveryAddress: string;
  deliveryPostalCode: string;
  deliveryZoneLabel: string;
  billingAddress: string;
  billingPostalCode: string;
  paymentMethod: string;
  items: OrderItemSnapshot[];
  freeCharmIncluded: boolean;
  freeCharmChoice?: string;
  subtotal: number;
  discountAmount: number;
  discountReason?: string;
  deliveryFee: number;
  total: number;
}

const ACCOUNTS_KEY = 'bagaysayo_accounts_v1';
const SESSION_KEY = 'bagaysayo_session_email_v1';
const ORDERS_KEY = 'bagaysayo_orders_v1';

export function loadAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveAccount(account: UserAccount): void {
  const existing = loadAccounts().filter(
    (a) => a.email.toLowerCase() !== account.email.toLowerCase()
  );
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...existing, account]));
  localStorage.setItem(SESSION_KEY, account.email);
}

export function getCurrentUser(): UserAccount | null {
  try {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const found = loadAccounts().find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
    return found ?? null;
  } catch {
    return null;
  }
}

export function signInAccount(
  email: string,
  password: string
): { user?: UserAccount; error?: string } {
  const found = loadAccounts().find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!found) {
    return { error: 'No account found with that email address.' };
  }
  if (found.password !== password) {
    return { error: 'Incorrect password. Please try again.' };
  }
  localStorage.setItem(SESSION_KEY, found.email);
  return { user: found };
}

export function signOutAccount(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function loadOrders(): CompletedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as CompletedOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: CompletedOrder): void {
  const existing = loadOrders();
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...existing]));
}

export function isFirstPurchaseForEmail(email?: string | null): boolean {
  if (!email || !email.trim()) {
    return false;
  }
  const orders = loadOrders();
  const normalized = email.trim().toLowerCase();
  return !orders.some((o) => o.email.toLowerCase() === normalized);
}

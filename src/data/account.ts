import { PhilippineRegion } from './locations';

export type OrderStatus = 'ongoing' | 'completed' | 'cancelled';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  region?: PhilippineRegion;
  province?: string;
  city?: string;
  postalCode?: string;
  addressLine?: string;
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
  status: OrderStatus;
  checkoutMode: 'account' | 'guest';
  customerName: string;
  contactNumber: string;
  email: string;
  fulfillment: 'delivery' | 'pickup';
  selectedBranchLabel: string;
  pickupBoutique?: string;
  region?: PhilippineRegion;
  province?: string;
  city?: string;
  deliveryAddress: string;
  deliveryPostalCode: string;
  deliveryZoneLabel: string;
  paymentMethod: string;
  paymentReference?: string;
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

export function updateAccountProfile(
  currentEmail: string,
  updates: {
    name: string;
    email: string;
    phone: string;
    region?: PhilippineRegion;
    province?: string;
    city?: string;
    postalCode?: string;
    addressLine?: string;
    newPassword?: string;
  }
): { user?: UserAccount; error?: string } {
  const accounts = loadAccounts();
  const currentIndex = accounts.findIndex(
    (a) => a.email.toLowerCase() === currentEmail.trim().toLowerCase()
  );
  if (currentIndex === -1) {
    return { error: 'Account could not be found.' };
  }

  const nextEmail = updates.email.trim();
  const emailChanged =
    nextEmail.toLowerCase() !== currentEmail.trim().toLowerCase();

  if (
    emailChanged &&
    accounts.some((a) => a.email.toLowerCase() === nextEmail.toLowerCase())
  ) {
    return { error: 'Another account already uses that email address.' };
  }

  if (updates.newPassword && updates.newPassword.length < 4) {
    return { error: 'Password must be at least 4 characters.' };
  }

  const currentUser = accounts[currentIndex];
  const updatedUser: UserAccount = {
    ...currentUser,
    name: updates.name.trim(),
    email: nextEmail,
    phone: updates.phone.trim(),
    region: updates.region,
    province: updates.province?.trim() || undefined,
    city: updates.city?.trim() || undefined,
    postalCode: updates.postalCode?.trim() || undefined,
    addressLine: updates.addressLine?.trim() || undefined,
    password: updates.newPassword ? updates.newPassword : currentUser.password,
  };

  const nextAccounts = [...accounts];
  nextAccounts[currentIndex] = updatedUser;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts));
  localStorage.setItem(SESSION_KEY, updatedUser.email);

  if (emailChanged) {
    const orders = loadOrders().map((o) =>
      o.email.toLowerCase() === currentEmail.trim().toLowerCase()
        ? { ...o, email: updatedUser.email }
        : o
    );
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  return { user: updatedUser };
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
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<CompletedOrder>[];
    return parsed.map((o) => ({
      ...(o as CompletedOrder),
      status: o.status ?? 'ongoing',
      selectedBranchLabel:
        o.selectedBranchLabel ?? o.pickupBoutique ?? 'Manila Main Branch',
    }));
  } catch {
    return [];
  }
}

export function saveOrder(order: CompletedOrder): void {
  const existing = loadOrders();
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...existing]));
}

export function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus
): CompletedOrder[] {
  const updated = loadOrders().map((order) =>
    order.orderNumber === orderNumber ? { ...order, status } : order
  );
  localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
  return updated;
}

export function findOrderByTrackingCode(
  trackingQuery: string
): CompletedOrder | null {
  const normalized = trackingQuery.trim().toLowerCase();
  if (!normalized) return null;
  const orders = loadOrders();
  return (
    orders.find(
      (o) =>
        o.trackingCode.toLowerCase() === normalized ||
        o.orderNumber.toLowerCase() === normalized
    ) ?? null
  );
}

export function isFirstPurchaseForEmail(email?: string | null): boolean {
  if (!email || !email.trim()) {
    return false;
  }
  const orders = loadOrders();
  const normalized = email.trim().toLowerCase();
  return !orders.some(
    (o) => o.email.toLowerCase() === normalized && o.status !== 'cancelled'
  );
}

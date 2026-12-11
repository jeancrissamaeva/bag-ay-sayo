import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LogOut, Package, X } from 'lucide-react';
import {
  CompletedOrder,
  loadOrders,
  saveAccount,
  signInAccount,
  signOutAccount,
  UserAccount,
} from '../data/account';

interface AccountModalProps {
  open: boolean;
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  onClose: () => void;
}

export function AccountModal({
  open,
  currentUser,
  onUserChange,
  onClose,
}: AccountModalProps) {
  const [tab, setTab] = useState<'signin' | 'create'>('signin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [orders, setOrders] = useState<CompletedOrder[]>([]);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    setError('');
    if (currentUser) {
      const all = loadOrders().filter(
        (o) => o.email.toLowerCase() === currentUser.email.toLowerCase()
      );
      setOrders(all);
    }
  }, [open, currentUser]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'create') {
      if (!name.trim() || !phone.trim() || !email.trim() || password.length < 4) {
        setError('Please complete all fields (password min 4 characters).');
        return;
      }
      const user: UserAccount = {
        id: `usr_${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
        createdAt: new Date().toISOString(),
      };
      saveAccount(user);
      onUserChange(user);
    } else {
      const res = signInAccount(email, password);
      if (res.error || !res.user) {
        setError(res.error ?? 'Could not sign in.');
        return;
      }
      onUserChange(res.user);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Bag-ay Sa'yo Account"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#13294B]/45 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98, y: 8 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[88vh] w-full max-w-lg overflow-y-auto bg-[#F9EEE0] p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#13294B] hover:text-[#C98B5B]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            {currentUser ? (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                  Member Account
                </p>
                <h2 className="mt-1 font-serif text-3xl font-normal text-[#13294B]">
                  {currentUser.name}
                </h2>
                <p className="mt-1 text-[13.5px] text-[#13294B]/70">
                  {currentUser.email} · {currentUser.phone}
                </p>

                <div className="mt-6 border-t border-[#13294B]/12 pt-5">
                  <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#13294B]">
                    <Package className="h-4 w-4 text-[#C98B5B]" strokeWidth={1.6} />
                    <span>Saved Orders ({orders.length})</span>
                  </div>

                  {orders.length === 0 ? (
                    <p className="mt-3 text-[13.5px] text-[#13294B]/65">
                      No orders placed under this account yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {orders.map((ord) => (
                        <li
                          key={ord.orderNumber}
                          className="border border-[#13294B]/12 p-3.5 text-[13px]"
                        >
                          <div className="flex justify-between font-medium text-[#13294B]">
                            <span>{ord.orderNumber}</span>
                            <span className="tabular-nums">
                              ₱{ord.total.toLocaleString('en-PH')}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11.5px] text-[#C98B5B]">
                            Tracking: {ord.trackingCode}
                          </p>
                          <p className="mt-1 text-[12px] text-[#13294B]/70">
                            {ord.items
                              .map((i) => `${i.name} (×${i.quantity})`)
                              .join(', ')}
                            {ord.freeCharmIncluded ? ' + Free Bag Charm' : ''}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-6 flex justify-end border-t border-[#13294B]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      signOutAccount();
                      onUserChange(null);
                    }}
                    className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.1em] text-[#13294B]/75 hover:text-[#13294B]"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.5} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                  Bag-ay Sa'yo Member
                </p>
                <h2 className="mt-1 font-serif text-3xl font-normal text-[#13294B]">
                  {tab === 'signin' ? 'Sign In' : 'Create Account'}
                </h2>

                <div className="mt-4 flex gap-5 border-b border-[#13294B]/12 pb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin');
                      setError('');
                    }}
                    className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                      tab === 'signin'
                        ? 'text-[#13294B] underline underline-offset-4'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('create');
                      setError('');
                    }}
                    className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                      tab === 'create'
                        ? 'text-[#13294B] underline underline-offset-4'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {tab === 'create' && (
                    <>
                      <div>
                        <label
                          htmlFor="acc-name"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Full Name
                        </label>
                        <input
                          id="acc-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Juan Dela Cruz"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="acc-phone"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Contact Number
                        </label>
                        <input
                          id="acc-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0917 555 0142"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="acc-email"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                    >
                      Email Address
                    </label>
                    <input
                      id="acc-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acc-pass"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                    >
                      Password
                    </label>
                    <input
                      id="acc-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p className="text-[12.5px] font-medium text-[#8B261D]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                  >
                    {tab === 'signin' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

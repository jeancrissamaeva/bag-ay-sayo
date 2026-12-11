import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Building2,
  CheckCircle2,
  Copy,
  Gift,
  Lock,
  Mail,
  QrCode,
  Store,
  Tag,
  Truck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  CompletedOrder,
  isFirstPurchaseForEmail,
  saveAccount,
  saveOrder,
  signInAccount,
  UserAccount,
} from '../data/account';
import {
  CHARM_CHOICES,
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD,
  FREE_CHARM_THRESHOLD,
} from '../data/catalog';
import {
  ALL_BRANCHES,
  calculateBranchShippingFee,
  formatRegionLabel,
  getCitiesForProvince,
  getProvincesForRegion,
  PHILIPPINE_REGIONS,
  PhilippineRegion,
} from '../data/locations';
import { BagItem } from './BagDrawer';

interface CheckoutModalProps {
  open: boolean;
  items: BagItem[];
  freeCharmChoice: string;
  onChangeFreeCharm: (charm: string) => void;
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  onOrderCompleted: (order: CompletedOrder) => void;
  onClose: () => void;
}

type CheckoutStep = 'auth-gate' | 'form' | 'confirmation';
type AuthTab = 'create' | 'signin';
type PaymentPopupKind = 'gcash' | 'bank' | null;

const BANK_OR_CARD_CHANNELS = [
  'BDO Unibank',
  'BPI (Bank of the Philippine Islands)',
  'Metrobank',
  'UnionBank',
  'Visa / Mastercard (Credit or Debit)',
] as const;

// Deterministic scannable-style QR matrix (21x21 modules with 3 finder patterns)
const QR_GRID: number[][] = (() => {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(0));
  const stampFinder = (top: number, left: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = isBorder || isInner ? 1 : 0;
      }
    }
  };
  stampFinder(0, 0);
  stampFinder(0, size - 7);
  stampFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft || r === 6 || c === 6) {
        continue;
      }
      grid[r][c] = (r * 7 + c * 11 + (r ^ c) * 3) % 5 < 2 ? 1 : 0;
    }
  }
  return grid;
})();

function MerchantPaymentQrSvg() {
  return (
    <svg
      viewBox="0 0 210 210"
      className="h-44 w-44 shrink-0 border border-[#13294B]/15 bg-white p-3 shadow-sm"
      role="img"
      aria-label="GCash and Maya QR Code for Bag-ay Sa'yo"
    >
      {QR_GRID.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c * 10}
              y={r * 10}
              width="9.4"
              height="9.4"
              fill="#13294B"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function CheckoutModal({
  open,
  items,
  freeCharmChoice,
  onChangeFreeCharm,
  currentUser,
  onUserChange,
  onOrderCompleted,
  onClose,
}: CheckoutModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<CheckoutStep>('auth-gate');
  const [checkoutMode, setCheckoutMode] = useState<'account' | 'guest'>('guest');
  const [authTab, setAuthTab] = useState<AuthTab>('create');

  // Auth gate inputs
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Checkout contact & fulfillment
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedBranchId, setSelectedBranchId] = useState(ALL_BRANCHES[0].id);

  // Cascading Delivery Address (Region -> Province -> City + Postal Code + Address Line)
  const [customerRegion, setCustomerRegion] = useState<PhilippineRegion>('luzon');
  const [customerProvince, setCustomerProvince] = useState(
    getProvincesForRegion('luzon')[0].name
  );
  const [customerCity, setCustomerCity] = useState(
    getProvincesForRegion('luzon')[0].cities[0]
  );
  const [deliveryPostalCode, setDeliveryPostalCode] = useState('');
  const [addressLine, setAddressLine] = useState('');

  // Payment method + Popup & Completion Lock
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery (COD)');
  const [activePaymentPopup, setActivePaymentPopup] =
    useState<PaymentPopupKind>(null);
  const [paidState, setPaidState] = useState<{
    method: string;
    amount: number;
  } | null>(null);

  const [eWalletRef, setEWalletRef] = useState('');
  const [bankChannel, setBankChannel] = useState<string>(
    BANK_OR_CARD_CHANNELS[0]
  );
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountOrCardNumber, setAccountOrCardNumber] = useState('');
  const [expiryOrRef, setExpiryOrRef] = useState('');
  const [bankPopupError, setBankPopupError] = useState('');

  const [formError, setFormError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(
    null
  );
  const [copiedTracking, setCopiedTracking] = useState(false);

  const prefillFromUser = (user: UserAccount) => {
    setFullName(user.name);
    setContactNumber(user.phone);
    setEmail(user.email);
    const userReg = user.region ?? 'luzon';
    const provList = getProvincesForRegion(userReg);
    const matchedProv =
      provList.find((p) => p.name === user.province)?.name ?? provList[0].name;
    const cityList = getCitiesForProvince(userReg, matchedProv);
    const matchedCity =
      cityList.find((c) => c === user.city) ?? cityList[0] ?? '';

    setCustomerRegion(userReg);
    setCustomerProvince(matchedProv);
    setCustomerCity(matchedCity);
    if (user.postalCode) setDeliveryPostalCode(user.postalCode);
    if (user.addressLine) setAddressLine(user.addressLine);
  };

  useEffect(() => {
    if (!open) return;
    setFormError('');
    setAuthError('');
    setBankPopupError('');
    setCompletedOrder(null);
    setCopiedTracking(false);
    setActivePaymentPopup(null);
    setPaidState(null);

    if (currentUser) {
      setCheckoutMode('account');
      setStep('form');
      prefillFromUser(currentUser);
    } else {
      setStep('auth-gate');
      setCheckoutMode('guest');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePaymentPopup) {
          setActivePaymentPopup(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, activePaymentPopup, onClose]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const hasAccount = checkoutMode === 'account' && Boolean(currentUser);
  const isFirstPurchase =
    hasAccount && isFirstPurchaseForEmail(currentUser?.email);
  const meetsMinSpend = subtotal >= DISCOUNT_THRESHOLD;
  const qualifiesForDiscount = hasAccount && isFirstPurchase && meetsMinSpend;
  const discountAmount = qualifiesForDiscount
    ? Math.round(subtotal * DISCOUNT_RATE)
    : 0;
  const potentialDiscount = Math.round(subtotal * DISCOUNT_RATE);
  const remainingForMinSpend = Math.max(0, DISCOUNT_THRESHOLD - subtotal);
  const discountReason = qualifiesForDiscount
    ? '30% Off First Purchase (Account · ₱2,000+ Min. Spend)'
    : undefined;

  const qualifiesForFreeCharm = subtotal >= FREE_CHARM_THRESHOLD;

  const activeBranch =
    ALL_BRANCHES.find((b) => b.id === selectedBranchId) ?? ALL_BRANCHES[0];

  const availableProvinces = useMemo(
    () => getProvincesForRegion(customerRegion),
    [customerRegion]
  );
  const availableCities = useMemo(
    () => getCitiesForProvince(customerRegion, customerProvince),
    [customerRegion, customerProvince]
  );

  const handleRegionChange = (nextReg: PhilippineRegion) => {
    const nextProvs = getProvincesForRegion(nextReg);
    setCustomerRegion(nextReg);
    setCustomerProvince(nextProvs[0].name);
    setCustomerCity(nextProvs[0].cities[0] ?? '');
  };

  const handleProvinceChange = (nextProv: string) => {
    const nextCities = getCitiesForProvince(customerRegion, nextProv);
    setCustomerProvince(nextProv);
    setCustomerCity(nextCities[0] ?? '');
  };

  const shippingQuote = useMemo(
    () =>
      calculateBranchShippingFee({
        branchId: selectedBranchId,
        customerRegion,
        customerCity,
      }),
    [selectedBranchId, customerRegion, customerCity]
  );

  const deliveryFee = fulfillment === 'pickup' ? 0 : shippingQuote.fee;
  const grandTotal = subtotal - discountAmount + deliveryFee;

  const isPaymentCompleted =
    paymentMethod === 'Cash on Delivery (COD)' ||
    (paidState !== null &&
      paidState.method === paymentMethod &&
      paidState.amount === grandTotal);

  const handleSelectPaymentMethod = (method: string) => {
    setPaymentMethod(method);
    setFormError('');
    setBankPopupError('');
    if (method === 'GCash / Maya') {
      setActivePaymentPopup('gcash');
    } else if (method === 'Card / Bank Transfer') {
      setActivePaymentPopup('bank');
    } else {
      setActivePaymentPopup(null);
    }
  };

  const handleConfirmQrPayment = () => {
    setPaidState({ method: 'GCash / Maya', amount: grandTotal });
    setActivePaymentPopup(null);
    setFormError('');
  };

  const handleConfirmBankPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setBankPopupError('');
    if (
      !accountHolderName.trim() ||
      !accountOrCardNumber.trim() ||
      !expiryOrRef.trim()
    ) {
      setBankPopupError(
        'Please complete Account / Cardholder Name, Account / Card Number, and Expiry / Transfer Reference.'
      );
      return;
    }
    setPaidState({ method: 'Card / Bank Transfer', amount: grandTotal });
    setActivePaymentPopup(null);
    setFormError('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authTab === 'create') {
      if (
        !authName.trim() ||
        !authEmail.trim() ||
        !authPhone.trim() ||
        authPassword.length < 4
      ) {
        setAuthError(
          'Please fill in your name, contact number, email, and a password (at least 4 characters).'
        );
        return;
      }
      const newUser: UserAccount = {
        id: `usr_${Date.now()}`,
        name: authName.trim(),
        email: authEmail.trim(),
        phone: authPhone.trim(),
        password: authPassword,
        createdAt: new Date().toISOString(),
      };
      saveAccount(newUser);
      onUserChange(newUser);
      setCheckoutMode('account');
      prefillFromUser(newUser);
      setStep('form');
    } else {
      const result = signInAccount(authEmail, authPassword);
      if (result.error || !result.user) {
        setAuthError(result.error ?? 'Could not sign in.');
        return;
      }
      onUserChange(result.user);
      setCheckoutMode('account');
      prefillFromUser(result.user);
      setStep('form');
    }
  };

  const handleContinueAsGuest = () => {
    setCheckoutMode('guest');
    setStep('form');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !contactNumber.trim() || !email.trim()) {
      setFormError(
        'Please provide your full name, contact number, and email address.'
      );
      return;
    }

    if (
      fulfillment === 'delivery' &&
      (!customerProvince ||
        !customerCity ||
        !deliveryPostalCode.trim() ||
        !addressLine.trim())
    ) {
      setFormError(
        'Please complete your delivery Region, Province, City, Postal Code, and Address Line.'
      );
      return;
    }

    if (!isPaymentCompleted) {
      if (paymentMethod === 'GCash / Maya') {
        setFormError('Please complete your QR payment before placing your order.');
        setActivePaymentPopup('gcash');
      } else {
        setFormError(
          'Please complete your Card / Bank Transfer details before placing your order.'
        );
        setActivePaymentPopup('bank');
      }
      return;
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const trackingDigits = Math.floor(100000 + Math.random() * 900000);

    const branchDisplay = `${activeBranch.cityLabel} (${formatRegionLabel(
      activeBranch.region
    )}) — ${activeBranch.branchName}`;

    const resolvedDeliveryAddr =
      fulfillment === 'pickup'
        ? `Boutique Pickup — ${activeBranch.address}`
        : addressLine.trim();
    const resolvedPostal =
      fulfillment === 'pickup'
        ? activeBranch.postalCode
        : deliveryPostalCode.trim();
    const resolvedCity =
      fulfillment === 'pickup' ? activeBranch.cityLabel : customerCity;
    const resolvedProvince =
      fulfillment === 'pickup' ? activeBranch.cityLabel : customerProvince;
    const resolvedRegion =
      fulfillment === 'pickup' ? activeBranch.region : customerRegion;

    const resolvedPaymentRef =
      paymentMethod === 'GCash / Maya'
        ? eWalletRef.trim()
          ? `Paid via QR · Ref: ${eWalletRef.trim()}`
          : 'Paid via QR'
        : paymentMethod === 'Card / Bank Transfer'
          ? `${bankChannel} · ${accountHolderName.trim()} (${accountOrCardNumber
              .trim()
              .slice(-4)
              .padStart(4, '*')})`
          : undefined;

    const order: CompletedOrder = {
      orderNumber: `BGY-2026-${randomDigits}`,
      trackingCode: `TRK-PH-${trackingDigits}`,
      createdAt: new Date().toISOString(),
      status: 'ongoing',
      checkoutMode,
      customerName: fullName.trim(),
      contactNumber: contactNumber.trim(),
      email: email.trim(),
      fulfillment,
      selectedBranchLabel: branchDisplay,
      pickupBoutique: fulfillment === 'pickup' ? branchDisplay : undefined,
      region: resolvedRegion,
      province: resolvedProvince,
      city: resolvedCity,
      deliveryAddress: resolvedDeliveryAddr,
      deliveryPostalCode: resolvedPostal,
      deliveryZoneLabel:
        fulfillment === 'pickup'
          ? `${activeBranch.cityLabel} Boutique Pickup`
          : shippingQuote.routeLabel,
      paymentMethod,
      paymentReference: resolvedPaymentRef,
      items: items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
        variant: i.variant,
        monogram: i.monogram,
      })),
      freeCharmIncluded: qualifiesForFreeCharm,
      freeCharmChoice: qualifiesForFreeCharm ? freeCharmChoice : undefined,
      subtotal,
      discountAmount,
      discountReason,
      deliveryFee,
      total: grandTotal,
    };

    saveOrder(order);
    setCompletedOrder(order);
    onOrderCompleted(order);
    setStep('confirmation');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Bag-ay Sa'yo Checkout"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#13294B]/45 p-3 sm:p-6 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98, y: 8 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden bg-[#F9EEE0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Header */}
            <div className="flex items-center justify-between border-b border-[#13294B]/12 px-6 py-4 sm:px-8">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                  Bag-ay Sa'yo Checkout
                </p>
                <h2 className="font-serif text-2xl font-normal text-[#13294B] sm:text-3xl">
                  {step === 'auth-gate' && 'Account or Guest Checkout'}
                  {step === 'form' && 'Delivery & Payment'}
                  {step === 'confirmation' && 'Order Confirmed'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="flex h-10 w-10 items-center justify-center text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
              {/* STEP 1: CREATE ACCOUNT OR ORDER AS GUEST GATE */}
              {step === 'auth-gate' && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                  {/* Left: Create an Account Now / Sign In */}
                  <div className="border border-[#13294B]/15 bg-[#F9EEE0] p-6 md:col-span-7">
                    <div className="flex items-center justify-between border-b border-[#13294B]/12 pb-4">
                      <div className="flex items-center gap-2.5">
                        <UserPlus
                          className="h-5 w-5 text-[#C98B5B]"
                          strokeWidth={1.6}
                        />
                        <h3 className="font-serif text-2xl font-normal text-[#13294B]">
                          {authTab === 'create'
                            ? 'Create an account now'
                            : 'Sign in to your account'}
                        </h3>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-4 border-b border-[#13294B]/10 pb-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('create');
                          setAuthError('');
                        }}
                        className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                          authTab === 'create'
                            ? 'text-[#13294B] underline underline-offset-4'
                            : 'text-[#13294B]/55 hover:text-[#13294B]'
                        }`}
                      >
                        Create Account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('signin');
                          setAuthError('');
                        }}
                        className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                          authTab === 'signin'
                            ? 'text-[#13294B] underline underline-offset-4'
                            : 'text-[#13294B]/55 hover:text-[#13294B]'
                        }`}
                      >
                        Existing Member Sign In
                      </button>
                    </div>

                    <div className="mt-4 border border-[#13294B]/12 bg-[#F3E4D0]/65 px-4 py-3 text-[12.5px] leading-relaxed text-[#13294B]">
                      <p className="font-semibold">
                        Member Perk: 30% Off Your First Purchase
                      </p>
                      <p className="mt-0.5 text-[#13294B]/80">
                        Create an account first with a minimum spend of ₱2,000 to
                        unlock 30% off.{' '}
                        {meetsMinSpend
                          ? `Your ₱${subtotal.toLocaleString('en-PH')} cart qualifies to save ₱${potentialDiscount.toLocaleString('en-PH')}!`
                          : `Add ₱${remainingForMinSpend.toLocaleString('en-PH')} more to reach ₱2,000.`}
                      </p>
                    </div>

                    <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                      {authTab === 'create' && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="gate-name"
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                            >
                              Full Name
                            </label>
                            <input
                              id="gate-name"
                              type="text"
                              required
                              value={authName}
                              onChange={(e) => setAuthName(e.target.value)}
                              placeholder="Juan Dela Cruz"
                              className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="gate-phone"
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                            >
                              Contact Number
                            </label>
                            <input
                              id="gate-phone"
                              type="tel"
                              required
                              value={authPhone}
                              onChange={(e) => setAuthPhone(e.target.value)}
                              placeholder="0917 555 0142"
                              className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="gate-email"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Email Address
                        </label>
                        <input
                          id="gate-email"
                          type="email"
                          required
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="gate-password"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Password
                        </label>
                        <input
                          id="gate-password"
                          type="password"
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="At least 4 characters"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>

                      {authError && (
                        <p className="text-[13px] font-medium text-[#8B261D]">
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                      >
                        {authTab === 'create'
                          ? 'Create Account & Continue'
                          : 'Sign In & Continue'}
                      </button>
                    </form>
                  </div>

                  {/* Right: Order as a Guest */}
                  <div className="flex flex-col justify-between border border-[#13294B]/15 bg-[#F3E4D0]/65 p-6 md:col-span-5">
                    <div>
                      <div className="flex items-center gap-2.5 border-b border-[#13294B]/12 pb-4">
                        <Mail className="h-5 w-5 text-[#C98B5B]" strokeWidth={1.6} />
                        <h3 className="font-serif text-2xl font-normal text-[#13294B]">
                          Order as a guest
                        </h3>
                      </div>

                      <p className="mt-4 text-[14px] leading-relaxed text-[#13294B]/80">
                        Prefer a quick checkout without creating an account? You
                        can order as a guest right away.
                      </p>
                      <ul className="mt-4 space-y-2 text-[13px] text-[#13294B]/75">
                        <li>· Quick checkout without creating an account</li>
                        <li>· 1 free bag charm included on ₱1,000+ orders</li>
                        <li>
                          · Shipping fee computed from your branch &amp; delivery
                          address
                        </li>
                        <li>· Order tracking sent straight to your email</li>
                        <li className="pt-1 text-[#C98B5B]">
                          · Note: 30% off first purchase (min. spend ₱2,000)
                          requires creating an account first
                        </li>
                      </ul>
                    </div>

                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={handleContinueAsGuest}
                        className="w-full rounded-full border border-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                      >
                        Continue as Guest
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CHECKOUT FORM (NO BILLING ADDRESS) */}
              {step === 'form' && (
                <form
                  onSubmit={handlePlaceOrder}
                  className="grid grid-cols-1 gap-8 lg:grid-cols-12"
                >
                  {/* Left Column: Contact Details, Delivery Address & Payment */}
                  <div className="space-y-7 lg:col-span-7">
                    {/* Active Checkout Mode Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border border-[#13294B]/12 bg-[#F3E4D0]/60 px-4 py-3 text-[13px]">
                      <div className="flex items-center gap-2 text-[#13294B]">
                        {checkoutMode === 'account' && currentUser ? (
                          <>
                            <UserCheck
                              className="h-4 w-4 text-[#C98B5B]"
                              strokeWidth={1.6}
                            />
                            <span>
                              Checking out as{' '}
                              <strong className="font-semibold">
                                {currentUser.name}
                              </strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <Mail
                              className="h-4 w-4 text-[#C98B5B]"
                              strokeWidth={1.6}
                            />
                            <span>
                              Guest Checkout — tracking order will be sent to your
                              email
                            </span>
                          </>
                        )}
                      </div>
                      {!currentUser && (
                        <button
                          type="button"
                          onClick={() => setStep('auth-gate')}
                          className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#C98B5B] underline underline-offset-4 hover:text-[#13294B]"
                        >
                          Create Account Instead
                        </button>
                      )}
                    </div>

                    {/* 01. Contact Details */}
                    <div>
                      <h3 className="font-serif text-2xl font-normal text-[#13294B]">
                        01. Contact Details
                      </h3>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="chk-name"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Full Name *
                          </label>
                          <input
                            id="chk-name"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Maria Clara Santos"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="chk-phone"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Contact Number *
                          </label>
                          <input
                            id="chk-phone"
                            type="tel"
                            required
                            value={contactNumber}
                            onChange={(e) => setContactNumber(e.target.value)}
                            placeholder="+63 917 555 0142"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="chk-email"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Email Address * (Order Tracking Sent Here)
                          </label>
                          <input
                            id="chk-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="maria@example.com"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 02. Delivery Address */}
                    <div className="border-t border-[#13294B]/10 pt-6">
                      <h3 className="font-serif text-2xl font-normal text-[#13294B]">
                        02. Delivery Address
                      </h3>

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setFulfillment('delivery')}
                          className={`flex items-center gap-3 border px-4 py-3 text-left transition-colors ${
                            fulfillment === 'delivery'
                              ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                              : 'border-[#13294B]/20 text-[#13294B] hover:border-[#13294B]'
                          }`}
                        >
                          <Truck className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                          <div>
                            <p className="text-[12.5px] font-semibold">
                              Doorstep Delivery
                            </p>
                            <p className="text-[11px] opacity-75">
                              Fee based on branch &amp; your address
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFulfillment('pickup')}
                          className={`flex items-center gap-3 border px-4 py-3 text-left transition-colors ${
                            fulfillment === 'pickup'
                              ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                              : 'border-[#13294B]/20 text-[#13294B] hover:border-[#13294B]'
                          }`}
                        >
                          <Store className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                          <div>
                            <p className="text-[12.5px] font-semibold">
                              Boutique Pickup (₱0)
                            </p>
                            <p className="text-[11px] opacity-75">
                              MOA Pasay, Cubao, Makati, Cebu, Davao, CDO
                            </p>
                          </div>
                        </button>
                      </div>

                      {/* Branch Selection */}
                      <div className="mt-4">
                        <label
                          htmlFor="chk-branch"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          {fulfillment === 'delivery'
                            ? 'Select Branch (Dispatch Origin) *'
                            : 'Select Branch for Free Pickup *'}
                        </label>
                        <select
                          id="chk-branch"
                          value={selectedBranchId}
                          onChange={(e) => setSelectedBranchId(e.target.value)}
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        >
                          {ALL_BRANCHES.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                              {branch.cityLabel} ({formatRegionLabel(branch.region)}) —{' '}
                              {branch.branchName}
                            </option>
                          ))}
                        </select>
                        {fulfillment === 'pickup' && (
                          <p className="mt-2 text-[12.5px] text-[#13294B]/70">
                            {activeBranch.address}, {activeBranch.postalCode} ·{' '}
                            {activeBranch.hours}
                          </p>
                        )}
                      </div>

                      {/* Full Cascading Delivery Address Form */}
                      {fulfillment === 'delivery' && (
                        <div className="mt-4 space-y-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="chk-region"
                                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                              >
                                Region *
                              </label>
                              <select
                                id="chk-region"
                                value={customerRegion}
                                onChange={(e) =>
                                  handleRegionChange(
                                    e.target.value as PhilippineRegion
                                  )
                                }
                                className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                              >
                                {PHILIPPINE_REGIONS.map((reg) => (
                                  <option key={reg.id} value={reg.id}>
                                    {reg.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="chk-province"
                                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                              >
                                Province *
                              </label>
                              <select
                                id="chk-province"
                                value={customerProvince}
                                onChange={(e) =>
                                  handleProvinceChange(e.target.value)
                                }
                                className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                              >
                                {availableProvinces.map((prov) => (
                                  <option key={prov.name} value={prov.name}>
                                    {prov.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="chk-city"
                                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                              >
                                City / Municipality *
                              </label>
                              <select
                                id="chk-city"
                                value={customerCity}
                                onChange={(e) => setCustomerCity(e.target.value)}
                                className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                              >
                                {availableCities.map((city) => (
                                  <option key={city} value={city}>
                                    {city}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="chk-del-postal"
                                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                              >
                                Postal Code *
                              </label>
                              <input
                                id="chk-del-postal"
                                type="text"
                                required
                                value={deliveryPostalCode}
                                onChange={(e) =>
                                  setDeliveryPostalCode(e.target.value)
                                }
                                placeholder="9000"
                                className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] tabular-nums text-[#13294B] focus:border-[#13294B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="chk-del-address"
                              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                            >
                              Address Line (House / Unit No., Street, Barangay) *
                            </label>
                            <input
                              id="chk-del-address"
                              type="text"
                              required
                              value={addressLine}
                              onChange={(e) => setAddressLine(e.target.value)}
                              placeholder="e.g. Unit 4B, Velez St., Barangay 29"
                              className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 03. Payment Method */}
                    <div className="border-t border-[#13294B]/10 pt-6">
                      <h3 className="font-serif text-2xl font-normal text-[#13294B]">
                        03. Payment Method
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {[
                          'Cash on Delivery (COD)',
                          'GCash / Maya',
                          'Card / Bank Transfer',
                        ].map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => handleSelectPaymentMethod(method)}
                            className={`border px-3.5 py-2.5 text-[12px] font-medium transition-colors ${
                              paymentMethod === method
                                ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                                : 'border-[#13294B]/20 text-[#13294B] hover:border-[#13294B]'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>

                      {/* Payment Status Summary & Reopen Popup Control */}
                      {paymentMethod === 'GCash / Maya' && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#13294B]/15 bg-[#F3E4D0]/55 px-4 py-3 text-[13px]">
                          {isPaymentCompleted ? (
                            <div className="flex items-center gap-2 font-medium text-[#13294B]">
                              <CheckCircle2 className="h-4 w-4 text-[#C98B5B]" />
                              <span>
                                GCash / Maya QR payment completed (₱
                                {grandTotal.toLocaleString('en-PH')})
                                {eWalletRef.trim() ? ` · Ref: ${eWalletRef.trim()}` : ''}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[#8B261D]">
                              <Lock className="h-4 w-4 shrink-0" />
                              <span>
                                QR payment required before placing this order.
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setActivePaymentPopup('gcash')}
                            className="inline-flex items-center gap-1.5 border border-[#13294B] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            <span>
                              {isPaymentCompleted
                                ? 'View QR Receipt'
                                : 'Open QR Payment'}
                            </span>
                          </button>
                        </div>
                      )}

                      {paymentMethod === 'Card / Bank Transfer' && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#13294B]/15 bg-[#F3E4D0]/55 px-4 py-3 text-[13px]">
                          {isPaymentCompleted ? (
                            <div className="flex items-center gap-2 font-medium text-[#13294B]">
                              <CheckCircle2 className="h-4 w-4 text-[#C98B5B]" />
                              <span>
                                {bankChannel} payment completed (₱
                                {grandTotal.toLocaleString('en-PH')})
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[#8B261D]">
                              <Lock className="h-4 w-4 shrink-0" />
                              <span>
                                Enter Card / Bank details in the popup to complete
                                payment.
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setActivePaymentPopup('bank')}
                            className="inline-flex items-center gap-1.5 border border-[#13294B] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                          >
                            <Building2 className="h-3.5 w-3.5" />
                            <span>
                              {isPaymentCompleted
                                ? 'Edit Bank Details'
                                : 'Enter Bank Details'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Order Summary */}
                  <div className="flex flex-col justify-between border border-[#13294B]/15 bg-[#F3E4D0]/55 p-6 lg:col-span-5">
                    <div>
                      <h3 className="border-b border-[#13294B]/12 pb-3 font-serif text-2xl font-normal text-[#13294B]">
                        Order Summary
                      </h3>

                      <ul className="divide-y divide-[#13294B]/10 py-3">
                        {items.map((item) => (
                          <li
                            key={item.key}
                            className="flex items-start justify-between gap-3 py-3 text-[13px]"
                          >
                            <div>
                              <p className="font-medium text-[#13294B]">
                                {item.product.name} × {item.quantity}
                              </p>
                              {item.variant && (
                                <p className="text-[11.5px] text-[#13294B]/65">
                                  {item.variant}
                                </p>
                              )}
                              {item.monogram && (
                                <p className="text-[11.5px] text-[#C98B5B]">
                                  Tag: {item.monogram}
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 font-medium tabular-nums text-[#13294B]">
                              ₱{(item.product.price * item.quantity).toLocaleString('en-PH')}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* 30% First-Purchase Discount Notice */}
                      {qualifiesForDiscount ? (
                        <div className="my-2 flex items-center justify-between border border-[#13294B]/15 bg-[#13294B] px-3.5 py-2.5 text-[12.5px] text-[#F9EEE0]">
                          <span className="flex items-center gap-1.5">
                            <Tag className="h-3.5 w-3.5 text-[#F2B134]" />
                            {discountReason}
                          </span>
                          <span className="font-semibold tabular-nums text-[#F2B134]">
                            -₱{discountAmount.toLocaleString('en-PH')}
                          </span>
                        </div>
                      ) : !hasAccount ? (
                        <div className="my-2 border border-[#13294B]/15 bg-[#F9EEE0] px-3.5 py-2.5 text-[12px] text-[#13294B]/80">
                          {meetsMinSpend ? (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span>
                                Create an account first to claim{' '}
                                <strong className="text-[#13294B]">
                                  30% off (-₱
                                  {potentialDiscount.toLocaleString('en-PH')})
                                </strong>{' '}
                                on your first purchase.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setAuthTab('create');
                                  setStep('auth-gate');
                                }}
                                className="font-medium uppercase tracking-[0.08em] text-[#C98B5B] underline underline-offset-4 hover:text-[#13294B]"
                              >
                                Create Account
                              </button>
                            </div>
                          ) : (
                            <span>
                              30% first-purchase discount requires creating an
                              account first &amp; ₱2,000 minimum spend (add ₱
                              {remainingForMinSpend.toLocaleString('en-PH')}{' '}
                              more).
                            </span>
                          )}
                        </div>
                      ) : isFirstPurchase && !meetsMinSpend ? (
                        <div className="my-2 border border-[#13294B]/15 bg-[#F9EEE0] px-3.5 py-2.5 text-[12px] text-[#13294B]/80">
                          Add{' '}
                          <strong className="tabular-nums text-[#13294B]">
                            ₱{remainingForMinSpend.toLocaleString('en-PH')}
                          </strong>{' '}
                          more to meet the ₱2,000 minimum spend and unlock 30%
                          off your first purchase.
                        </div>
                      ) : null}

                      {/* Complimentary Charm Box */}
                      {qualifiesForFreeCharm ? (
                        <div className="my-3 border border-[#13294B]/15 bg-[#F9EEE0] p-3.5">
                          <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#13294B]">
                            <span className="flex items-center gap-1.5">
                              <Gift className="h-4 w-4 text-[#C98B5B]" />
                              Free Bag Charm (₱1,000+ Order)
                            </span>
                            <span className="tabular-nums text-[#C98B5B]">₱0</span>
                          </div>
                          <label htmlFor="chk-free-charm" className="sr-only">
                            Choose free bag charm
                          </label>
                          <select
                            id="chk-free-charm"
                            value={freeCharmChoice}
                            onChange={(e) => onChangeFreeCharm(e.target.value)}
                            className="mt-2 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-2.5 py-1.5 text-[12px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          >
                            {CHARM_CHOICES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <p className="my-3 text-[12px] text-[#13294B]/65">
                          Add ₱
                          {(FREE_CHARM_THRESHOLD - subtotal).toLocaleString('en-PH')}{' '}
                          more to unlock 1 free Filipino bag charm.
                        </p>
                      )}

                      {/* Totals Breakdown */}
                      <dl className="mt-4 space-y-2 border-t border-[#13294B]/12 pt-4 text-[13.5px]">
                        <div className="flex justify-between">
                          <dt className="text-[#13294B]/75">Products Subtotal</dt>
                          <dd className="font-medium tabular-nums text-[#13294B]">
                            ₱{subtotal.toLocaleString('en-PH')}
                          </dd>
                        </div>
                        {qualifiesForDiscount && (
                          <div className="flex justify-between text-[#C98B5B]">
                            <dt>30% Discount</dt>
                            <dd className="font-medium tabular-nums">
                              -₱{discountAmount.toLocaleString('en-PH')}
                            </dd>
                          </div>
                        )}
                        {qualifiesForFreeCharm && (
                          <div className="flex justify-between text-[#C98B5B]">
                            <dt>Complimentary Bag Charm</dt>
                            <dd className="font-medium tabular-nums">₱0</dd>
                          </div>
                        )}
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#13294B]/75">
                            {fulfillment === 'pickup'
                              ? `Boutique Pickup (${activeBranch.cityLabel})`
                              : `Shipping (${shippingQuote.routeLabel} · ${shippingQuote.eta})`}
                          </dt>
                          <dd className="shrink-0 font-medium tabular-nums text-[#13294B]">
                            ₱{deliveryFee.toLocaleString('en-PH')}
                          </dd>
                        </div>
                        <div className="flex justify-between border-t border-[#13294B]/15 pt-3 text-[16px] font-semibold text-[#13294B]">
                          <dt>Total Due</dt>
                          <dd className="tabular-nums">
                            ₱{grandTotal.toLocaleString('en-PH')}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6">
                      {!isPaymentCompleted && (
                        <p className="mb-3 text-[12px] font-medium text-[#8B261D]">
                          Complete your {paymentMethod} payment in the popup window
                          before placing your order.
                        </p>
                      )}
                      {formError && (
                        <p className="mb-3 text-[12.5px] font-medium text-[#8B261D]">
                          {formError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={!isPaymentCompleted}
                        className="w-full rounded-full bg-[#13294B] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Place Order — ₱{grandTotal.toLocaleString('en-PH')}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* STEP 3: ORDER COMPLETED + TRACKING RECEIPT */}
              {step === 'confirmation' && completedOrder && (
                <div className="mx-auto max-w-2xl space-y-6">
                  <div className="flex items-start gap-4 border border-[#13294B]/15 bg-[#F3E4D0]/65 p-6">
                    <CheckCircle2
                      className="mt-1 h-7 w-7 shrink-0 text-[#13294B]"
                      strokeWidth={1.6}
                    />
                    <div className="flex-1">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                        Order {completedOrder.orderNumber} Confirmed
                      </p>
                      <h3 className="mt-1 font-serif text-3xl font-normal text-[#13294B]">
                        Salamat, {completedOrder.customerName}.
                      </h3>

                      {completedOrder.checkoutMode === 'guest' ? (
                        <div className="mt-3 border border-[#13294B]/15 bg-[#F9EEE0] p-4">
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#13294B]">
                            <Mail
                              className="h-4 w-4 text-[#C98B5B]"
                              strokeWidth={1.6}
                            />
                            <span>Guest Order Tracking Sent to Email</span>
                          </div>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#13294B]/80">
                            Because you ordered as a guest, your order tracking
                            number{' '}
                            <strong className="font-mono font-semibold text-[#13294B]">
                              {completedOrder.trackingCode}
                            </strong>{' '}
                            and live courier updates have been sent to{' '}
                            <strong className="text-[#13294B]">
                              {completedOrder.email}
                            </strong>
                            .
                          </p>
                        </div>
                      ) : (
                        <p className="mt-2 text-[14px] text-[#13294B]/80">
                          Your order is now in Ongoing Orders under your Bag-ay
                          Sa'yo account, and tracking details (
                          {completedOrder.trackingCode}) have also been sent to{' '}
                          <strong>{completedOrder.email}</strong>.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tracking Number + Status Bar */}
                  <div className="border border-[#13294B]/15 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#13294B]/10 pb-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B]/60">
                          Tracking Number
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#13294B]">
                          {completedOrder.trackingCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            completedOrder.trackingCode
                          );
                          setCopiedTracking(true);
                        }}
                        className="inline-flex items-center gap-1.5 border border-[#13294B]/25 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#13294B] hover:border-[#13294B]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copiedTracking ? 'Copied' : 'Copy Tracking'}</span>
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
                      <div className="border-t-2 border-[#13294B] pt-2 font-medium text-[#13294B]">
                        01. Confirmed
                      </div>
                      <div className="border-t-2 border-[#13294B]/20 pt-2 text-[#13294B]/60">
                        02. Artisan Packing
                      </div>
                      <div className="border-t-2 border-[#13294B]/20 pt-2 text-[#13294B]/60">
                        03.{' '}
                        {completedOrder.fulfillment === 'pickup'
                          ? 'Ready at Store'
                          : 'In Transit'}
                      </div>
                    </div>
                  </div>

                  {/* Delivery & Payment Receipt Details */}
                  <div className="grid grid-cols-1 gap-5 border border-[#13294B]/15 p-5 text-[13px] sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B]">
                        Delivery Address &amp; Contact
                      </p>
                      <p className="mt-1 font-medium text-[#13294B]">
                        {completedOrder.customerName}
                      </p>
                      <p className="tabular-nums text-[#13294B]/75">
                        {completedOrder.contactNumber}
                      </p>
                      <p className="mt-1 text-[#13294B]/80">
                        {completedOrder.deliveryAddress}
                        {completedOrder.city ? `, ${completedOrder.city}` : ''}
                        {completedOrder.province
                          ? `, ${completedOrder.province}`
                          : ''}
                        {completedOrder.region
                          ? `, ${formatRegionLabel(completedOrder.region)}`
                          : ''}{' '}
                        {completedOrder.deliveryPostalCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B]">
                        Branch &amp; Payment
                      </p>
                      <p className="mt-1 text-[#13294B]/80">
                        {completedOrder.selectedBranchLabel}
                      </p>
                      <p className="mt-2 font-medium text-[#13294B]">
                        {completedOrder.paymentMethod}
                      </p>
                      {completedOrder.paymentReference && (
                        <p className="mt-0.5 text-[12px] text-[#13294B]/70">
                          {completedOrder.paymentReference}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Totals Recap */}
                  <div className="border border-[#13294B]/15 p-5 text-[13.5px]">
                    {completedOrder.freeCharmIncluded && (
                      <p className="mb-2 flex items-center justify-between text-[#C98B5B]">
                        <span>
                          Free Bag Charm ({completedOrder.freeCharmChoice})
                        </span>
                        <span className="font-medium tabular-nums">₱0</span>
                      </p>
                    )}
                    <div className="flex justify-between text-[#13294B]/75">
                      <span>Products Subtotal</span>
                      <span className="tabular-nums">
                        ₱{completedOrder.subtotal.toLocaleString('en-PH')}
                      </span>
                    </div>
                    {completedOrder.discountAmount > 0 && (
                      <div className="mt-1 flex justify-between text-[#C98B5B]">
                        <span>{completedOrder.discountReason ?? '30% Discount'}</span>
                        <span className="tabular-nums">
                          -₱{completedOrder.discountAmount.toLocaleString('en-PH')}
                        </span>
                      </div>
                    )}
                    <div className="mt-1 flex justify-between text-[#13294B]/75">
                      <span>Shipping ({completedOrder.deliveryZoneLabel})</span>
                      <span className="tabular-nums">
                        ₱{completedOrder.deliveryFee.toLocaleString('en-PH')}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-[#13294B]/12 pt-2 text-[15px] font-semibold text-[#13294B]">
                      <span>Total Paid / Due</span>
                      <span className="tabular-nums">
                        ₱{completedOrder.total.toLocaleString('en-PH')}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full bg-[#13294B] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* DEDICATED PAYMENT POPUP MODAL (GCASH/MAYA QR OR CARD/BANK TRANSFER FORM) */}
          <AnimatePresence>
            {activePaymentPopup && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={
                  activePaymentPopup === 'gcash'
                    ? 'GCash / Maya QR Payment'
                    : 'Card / Bank Transfer Payment Form'
                }
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[60] flex items-center justify-center bg-[#13294B]/60 p-4 backdrop-blur-[2px]"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePaymentPopup(null);
                }}
              >
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.96, y: 10 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.97, y: 6 }
                  }
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-md border border-[#13294B]/20 bg-[#F9EEE0] p-6 shadow-2xl sm:p-7"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setActivePaymentPopup(null)}
                    aria-label="Close payment window"
                    className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>

                  {activePaymentPopup === 'gcash' ? (
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                        E-Wallet QR Payment
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#13294B]">
                        Scan to Pay via GCash / Maya
                      </h3>

                      <div className="mt-5 flex flex-col items-center border border-[#13294B]/12 bg-[#F3E4D0]/60 p-5 text-center">
                        <MerchantPaymentQrSvg />
                        <p className="mt-3 text-[13px] font-semibold text-[#13294B]">
                          Bag-ay Sa'yo Leather &amp; Woven Goods
                        </p>
                        <p className="text-[12px] text-[#13294B]/70">
                          GCash / Maya Account: 0917-555-8820
                        </p>
                        <p className="mt-2 font-serif text-2xl font-normal tabular-nums text-[#13294B]">
                          ₱{grandTotal.toLocaleString('en-PH')}
                        </p>
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="popup-ewallet-ref"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          GCash / Maya Reference No. (Optional)
                        </label>
                        <input
                          id="popup-ewallet-ref"
                          type="text"
                          value={eWalletRef}
                          onChange={(e) => setEWalletRef(e.target.value)}
                          placeholder="e.g. 9012 4481 3029"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] tabular-nums text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>

                      <div className="mt-5 flex flex-col gap-2.5">
                        <button
                          type="button"
                          onClick={handleConfirmQrPayment}
                          className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                        >
                          Confirm QR Payment — ₱{grandTotal.toLocaleString('en-PH')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePaymentPopup(null)}
                          className="w-full rounded-full border border-[#13294B]/25 px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:border-[#13294B]"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleConfirmBankPayment}>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                        Card or Bank Transfer
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#13294B]">
                        Enter Bank or Card Details
                      </h3>
                      <p className="mt-1 text-[13px] text-[#13294B]/70">
                        Amount Due:{' '}
                        <strong className="tabular-nums text-[#13294B]">
                          ₱{grandTotal.toLocaleString('en-PH')}
                        </strong>
                      </p>

                      <div className="mt-4 space-y-3.5">
                        <div>
                          <label
                            htmlFor="popup-bank-channel"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Bank / Card Channel *
                          </label>
                          <select
                            id="popup-bank-channel"
                            value={bankChannel}
                            onChange={(e) => setBankChannel(e.target.value)}
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          >
                            {BANK_OR_CARD_CHANNELS.map((ch) => (
                              <option key={ch} value={ch}>
                                {ch}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="popup-holder"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Account / Cardholder Name *
                          </label>
                          <input
                            id="popup-holder"
                            type="text"
                            required
                            value={accountHolderName}
                            onChange={(e) => setAccountHolderName(e.target.value)}
                            placeholder="Maria Clara Santos"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="popup-acct-num"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Bank Account / Card Number *
                          </label>
                          <input
                            id="popup-acct-num"
                            type="text"
                            required
                            value={accountOrCardNumber}
                            onChange={(e) =>
                              setAccountOrCardNumber(e.target.value)
                            }
                            placeholder="•••• •••• •••• 4281"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] tabular-nums text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="popup-bank-ref"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Expiry (MM/YY) or Transfer Reference *
                          </label>
                          <input
                            id="popup-bank-ref"
                            type="text"
                            required
                            value={expiryOrRef}
                            onChange={(e) => setExpiryOrRef(e.target.value)}
                            placeholder="08/28 or INSTAPAY-9421"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] tabular-nums text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>
                      </div>

                      {bankPopupError && (
                        <p className="mt-3 text-[12.5px] font-medium text-[#8B261D]">
                          {bankPopupError}
                        </p>
                      )}

                      <div className="mt-5 flex flex-col gap-2.5">
                        <button
                          type="submit"
                          className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                        >
                          Complete Bank / Card Payment — ₱
                          {grandTotal.toLocaleString('en-PH')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePaymentPopup(null)}
                          className="w-full rounded-full border border-[#13294B]/25 px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:border-[#13294B]"
                        >
                          Close
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

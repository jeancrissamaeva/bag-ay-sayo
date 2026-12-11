import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  Clock,
  LogOut,
  Package,
  Settings,
  X,
} from 'lucide-react';
import {
  CompletedOrder,
  loadOrders,
  OrderStatus,
  saveAccount,
  signInAccount,
  signOutAccount,
  updateAccountProfile,
  updateOrderStatus,
  UserAccount,
} from '../data/account';
import {
  formatRegionLabel,
  getCitiesForProvince,
  getProvincesForRegion,
  PHILIPPINE_REGIONS,
  PhilippineRegion,
} from '../data/locations';

type ProfileTab = 'ongoing' | 'completed' | 'cancelled' | 'settings';

interface AccountModalProps {
  open: boolean;
  initialProfileTab?: ProfileTab;
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  onClose: () => void;
}

export function AccountModal({
  open,
  initialProfileTab = 'ongoing',
  currentUser,
  onUserChange,
  onClose,
}: AccountModalProps) {
  const [authTab, setAuthTab] = useState<'signin' | 'create'>('signin');
  const [profileTab, setProfileTab] = useState<ProfileTab>('ongoing');
  const [expandedOrderNumber, setExpandedOrderNumber] = useState<string | null>(
    null
  );

  // Sign-in / Create account fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Orders & feedback
  const [orders, setOrders] = useState<CompletedOrder[]>([]);
  const [orderNotice, setOrderNotice] = useState('');

  // Account Settings fields
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRegion, setEditRegion] = useState<PhilippineRegion>('luzon');
  const [editProvince, setEditProvince] = useState(
    getProvincesForRegion('luzon')[0].name
  );
  const [editCity, setEditCity] = useState(
    getProvincesForRegion('luzon')[0].cities[0]
  );
  const [editPostalCode, setEditPostalCode] = useState('');
  const [editAddressLine, setEditAddressLine] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    setProfileTab(initialProfileTab);
    setError('');
    setOrderNotice('');
    setSettingsError('');
    setSettingsSavedMsg('');
    setExpandedOrderNumber(null);

    if (currentUser) {
      const userOrders = loadOrders().filter(
        (o) => o.email.toLowerCase() === currentUser.email.toLowerCase()
      );
      setOrders(userOrders);
      setEditName(currentUser.name);
      setEditEmail(currentUser.email);
      setEditPhone(currentUser.phone);
      const userReg = currentUser.region ?? 'luzon';
      const provList = getProvincesForRegion(userReg);
      const matchedProv =
        provList.find((p) => p.name === currentUser.province)?.name ??
        provList[0].name;
      const cityList = getCitiesForProvince(userReg, matchedProv);
      const matchedCity =
        cityList.find((c) => c === currentUser.city) ?? cityList[0];
      setEditRegion(userReg);
      setEditProvince(matchedProv);
      setEditCity(matchedCity);
      setEditPostalCode(currentUser.postalCode ?? '');
      setEditAddressLine(currentUser.addressLine ?? '');
      setEditPassword('');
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

  const ongoingOrders = useMemo(
    () => orders.filter((o) => o.status === 'ongoing'),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed'),
    [orders]
  );
  const cancelledOrders = useMemo(
    () => orders.filter((o) => o.status === 'cancelled'),
    [orders]
  );

  const visibleOrders =
    profileTab === 'ongoing'
      ? ongoingOrders
      : profileTab === 'completed'
        ? completedOrders
        : cancelledOrders;

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (authTab === 'create') {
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
      setProfileTab('ongoing');
    } else {
      const res = signInAccount(email, password);
      if (res.error || !res.user) {
        setError(res.error ?? 'Could not sign in.');
        return;
      }
      onUserChange(res.user);
      setProfileTab('ongoing');
    }
  };

  const handleStatusChange = (orderNumber: string, nextStatus: OrderStatus) => {
    if (!currentUser) return;
    const allUpdated = updateOrderStatus(orderNumber, nextStatus);
    const filtered = allUpdated.filter(
      (o) => o.email.toLowerCase() === currentUser.email.toLowerCase()
    );
    setOrders(filtered);
    setExpandedOrderNumber(null);
    setOrderNotice(
      nextStatus === 'cancelled'
        ? `Order ${orderNumber} moved to Cancelled Orders.`
        : `Order ${orderNumber} marked as Completed.`
    );
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSettingsError('');
    setSettingsSavedMsg('');

    if (!editName.trim() || !editEmail.trim() || !editPhone.trim()) {
      setSettingsError('Name, email, and contact number are required.');
      return;
    }

    const res = updateAccountProfile(currentUser.email, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      region: editRegion,
      province: editProvince,
      city: editCity,
      postalCode: editPostalCode,
      addressLine: editAddressLine,
      newPassword: editPassword.trim() || undefined,
    });

    if (res.error || !res.user) {
      setSettingsError(res.error ?? 'Unable to save settings.');
      return;
    }

    onUserChange(res.user);
    setEditPassword('');
    const refreshedOrders = loadOrders().filter(
      (o) => o.email.toLowerCase() === res.user!.email.toLowerCase()
    );
    setOrders(refreshedOrders);
    setSettingsSavedMsg('Your account settings and default address have been saved.');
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
            className={`relative max-h-[90vh] w-full overflow-y-auto bg-[#F9EEE0] p-6 shadow-2xl sm:p-8 ${
              currentUser ? 'max-w-2xl' : 'max-w-lg'
            }`}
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
                  Account Profile
                </p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-3xl font-normal text-[#13294B]">
                    {currentUser.name}
                  </h2>
                </div>
                <p className="mt-1 text-[13.5px] text-[#13294B]/70">
                  {currentUser.email} · {currentUser.phone}
                </p>
                {currentUser.addressLine && (
                  <p className="mt-0.5 text-[12.5px] text-[#13294B]/60">
                    {currentUser.addressLine}
                    {currentUser.city ? `, ${currentUser.city}` : ''}
                    {currentUser.province ? `, ${currentUser.province}` : ''}
                    {currentUser.region
                      ? `, ${formatRegionLabel(currentUser.region)}`
                      : ''}
                    {currentUser.postalCode ? ` ${currentUser.postalCode}` : ''}
                  </p>
                )}

                {/* Account Profile Navigation Tabs */}
                <div
                  role="tablist"
                  aria-label="Account profile sections"
                  className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#13294B]/12 pb-3"
                >
                  {(
                    [
                      {
                        id: 'ongoing',
                        label: `Ongoing (${ongoingOrders.length})`,
                        icon: Clock,
                      },
                      {
                        id: 'completed',
                        label: `Completed (${completedOrders.length})`,
                        icon: CheckCircle2,
                      },
                      {
                        id: 'cancelled',
                        label: `Cancelled (${cancelledOrders.length})`,
                        icon: Ban,
                      },
                      {
                        id: 'settings',
                        label: 'Account Settings',
                        icon: Settings,
                      },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = profileTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setProfileTab(item.id);
                          setOrderNotice('');
                          setSettingsSavedMsg('');
                          setSettingsError('');
                        }}
                        className={`relative inline-flex items-center gap-1.5 pb-1.5 text-[12px] font-medium uppercase tracking-[0.09em] transition-colors ${
                          active
                            ? 'text-[#13294B]'
                            : 'text-[#13294B]/55 hover:text-[#13294B]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>{item.label}</span>
                        {active && (
                          <span className="absolute -bottom-[13px] left-0 right-0 h-[1.5px] bg-[#C98B5B]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* ORDERS VIEW (ONGOING / COMPLETED / CANCELLED) */}
                {profileTab !== 'settings' ? (
                  <div className="mt-5">
                    {orderNotice && (
                      <div className="mb-4 border border-[#13294B]/15 bg-[#F3E4D0]/70 px-4 py-2.5 text-[12.5px] text-[#13294B]">
                        {orderNotice}
                      </div>
                    )}

                    {visibleOrders.length === 0 ? (
                      <div className="border border-[#13294B]/10 bg-[#F3E4D0]/35 px-5 py-8 text-center">
                        <Package
                          className="mx-auto h-6 w-6 text-[#C98B5B]/75"
                          strokeWidth={1.5}
                        />
                        <p className="mt-2.5 font-serif text-xl text-[#13294B]">
                          {profileTab === 'ongoing' && 'No ongoing orders right now.'}
                          {profileTab === 'completed' && 'No completed orders yet.'}
                          {profileTab === 'cancelled' && 'No cancelled orders.'}
                        </p>
                        <p className="mt-1 text-[12.5px] text-[#13294B]/60">
                          {profileTab === 'ongoing'
                            ? 'Placed orders will appear here while being crafted and delivered.'
                            : profileTab === 'completed'
                              ? 'Orders marked as received or completed will be archived here.'
                              : 'Orders you cancel from Ongoing will move here.'}
                        </p>
                      </div>
                    ) : (
                      <ul className="space-y-3">
                        {visibleOrders.map((ord) => {
                          const isExpanded = expandedOrderNumber === ord.orderNumber;
                          const formattedDate = new Date(
                            ord.createdAt
                          ).toLocaleDateString('en-PH', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          });

                          return (
                            <li
                              key={ord.orderNumber}
                              className="border border-[#13294B]/14 bg-[#F9EEE0] transition-colors hover:border-[#13294B]/30"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedOrderNumber(
                                    isExpanded ? null : ord.orderNumber
                                  )
                                }
                                aria-expanded={isExpanded}
                                className="flex w-full items-center justify-between gap-3 p-4 text-left"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                    <span className="font-medium text-[#13294B]">
                                      {ord.orderNumber}
                                    </span>
                                    <span className="text-[11.5px] text-[#13294B]/55">
                                      {formattedDate}
                                    </span>
                                    <span
                                      className={`text-[10.5px] font-semibold uppercase tracking-[0.1em] ${
                                        ord.status === 'ongoing'
                                          ? 'text-[#C98B5B]'
                                          : ord.status === 'completed'
                                            ? 'text-[#13294B]'
                                            : 'text-[#8B261D]'
                                      }`}
                                    >
                                      · {ord.status}
                                    </span>
                                  </div>
                                  <p className="mt-1 truncate text-[12.5px] text-[#13294B]/70">
                                    {ord.items
                                      .map((i) => `${i.name} (×${i.quantity})`)
                                      .join(', ')}
                                    {ord.freeCharmIncluded ? ' + Free Bag Charm' : ''}
                                  </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-3">
                                  <span className="text-[14px] font-medium tabular-nums text-[#13294B]">
                                    ₱{ord.total.toLocaleString('en-PH')}
                                  </span>
                                  <ChevronDown
                                    className={`h-4 w-4 text-[#13294B]/60 transition-transform duration-200 ${
                                      isExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </div>
                              </button>

                              {/* Expanded Order Details & Actions */}
                              <AnimatePresence initial={false}>
                                {isExpanded && (
                                  <motion.div
                                    initial={
                                      prefersReducedMotion
                                        ? { opacity: 1 }
                                        : { opacity: 0, height: 0 }
                                    }
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.22 }}
                                    className="overflow-hidden border-t border-[#13294B]/10 bg-[#F3E4D0]/45"
                                  >
                                    <div className="space-y-3 p-4 text-[12.5px]">
                                      <div className="flex flex-wrap justify-between gap-2 text-[#13294B]/80">
                                        <span>
                                          Tracking:{' '}
                                          <strong className="font-mono text-[#13294B]">
                                            {ord.trackingCode}
                                          </strong>
                                        </span>
                                        <span>{ord.paymentMethod}</span>
                                      </div>

                                      <div className="space-y-1 border-t border-[#13294B]/10 pt-2.5">
                                        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B]">
                                          Order Items
                                        </p>
                                        {ord.items.map((item, idx) => (
                                          <div
                                            key={`${ord.orderNumber}-${idx}`}
                                            className="flex justify-between gap-2 text-[#13294B]"
                                          >
                                            <span>
                                              {item.name} × {item.quantity}
                                              {item.variant ? ` (${item.variant})` : ''}
                                              {item.monogram
                                                ? ` · "${item.monogram}"`
                                                : ''}
                                            </span>
                                            <span className="tabular-nums">
                                              ₱
                                              {(
                                                item.price * item.quantity
                                              ).toLocaleString('en-PH')}
                                            </span>
                                          </div>
                                        ))}
                                        {ord.freeCharmIncluded && (
                                          <div className="flex justify-between text-[#C98B5B]">
                                            <span>
                                              Free Charm ({ord.freeCharmChoice})
                                            </span>
                                            <span>₱0</span>
                                          </div>
                                        )}
                                      </div>

                                      <div className="space-y-1 border-t border-[#13294B]/10 pt-2.5 text-[#13294B]/80">
                                        <p>
                                          <strong className="font-medium text-[#13294B]">
                                            Branch:
                                          </strong>{' '}
                                          {ord.selectedBranchLabel}
                                        </p>
                                        <p>
                                          <strong className="font-medium text-[#13294B]">
                                            Delivery Address:
                                          </strong>{' '}
                                          {ord.deliveryAddress}
                                          {ord.city ? `, ${ord.city}` : ''}
                                          {ord.province ? `, ${ord.province}` : ''}
                                          {ord.region
                                            ? `, ${formatRegionLabel(ord.region)}`
                                            : ''}{' '}
                                          {ord.deliveryPostalCode}
                                        </p>
                                        <p>
                                          <strong className="font-medium text-[#13294B]">
                                            Shipping:
                                          </strong>{' '}
                                          ₱{ord.deliveryFee.toLocaleString('en-PH')}
                                          {ord.discountAmount > 0 &&
                                            ` · Discount: -₱${ord.discountAmount.toLocaleString('en-PH')}`}
                                        </p>
                                      </div>

                                      {ord.status === 'ongoing' && (
                                        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#13294B]/10 pt-3">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleStatusChange(
                                                ord.orderNumber,
                                                'cancelled'
                                              )
                                            }
                                            className="rounded-full border border-[#8B261D]/45 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#8B261D] transition-colors hover:bg-[#8B261D] hover:text-[#F9EEE0]"
                                          >
                                            Cancel Order
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleStatusChange(
                                                ord.orderNumber,
                                                'completed'
                                              )
                                            }
                                            className="rounded-full bg-[#13294B] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                                          >
                                            Mark as Completed
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ) : (
                  /* ACCOUNT SETTINGS FORM */
                  <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="set-name"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Full Name *
                        </label>
                        <input
                          id="set-name"
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="set-phone"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Contact Number *
                        </label>
                        <input
                          id="set-phone"
                          type="tel"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="set-email"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Email Address *
                        </label>
                        <input
                          id="set-email"
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="set-password"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          New Password (Optional)
                        </label>
                        <input
                          id="set-password"
                          type="password"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Leave blank to keep current"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="border-t border-[#13294B]/10 pt-4">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                        Saved Delivery Address
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="set-region"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Region
                          </label>
                          <select
                            id="set-region"
                            value={editRegion}
                            onChange={(e) => {
                              const nextReg = e.target.value as PhilippineRegion;
                              const nextProvs = getProvincesForRegion(nextReg);
                              setEditRegion(nextReg);
                              setEditProvince(nextProvs[0].name);
                              setEditCity(nextProvs[0].cities[0]);
                            }}
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          >
                            {PHILIPPINE_REGIONS.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="set-province"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Province
                          </label>
                          <select
                            id="set-province"
                            value={editProvince}
                            onChange={(e) => {
                              const nextProv = e.target.value;
                              const nextCities = getCitiesForProvince(
                                editRegion,
                                nextProv
                              );
                              setEditProvince(nextProv);
                              setEditCity(nextCities[0] ?? '');
                            }}
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          >
                            {getProvincesForRegion(editRegion).map((prov) => (
                              <option key={prov.name} value={prov.name}>
                                {prov.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="set-city"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            City / Municipality
                          </label>
                          <select
                            id="set-city"
                            value={editCity}
                            onChange={(e) => setEditCity(e.target.value)}
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          >
                            {getCitiesForProvince(editRegion, editProvince).map(
                              (city) => (
                                <option key={city} value={city}>
                                  {city}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="set-postal"
                            className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                          >
                            Postal Code
                          </label>
                          <input
                            id="set-postal"
                            type="text"
                            value={editPostalCode}
                            onChange={(e) => setEditPostalCode(e.target.value)}
                            placeholder="9000"
                            className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] tabular-nums text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <label
                          htmlFor="set-address-line"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                        >
                          Address Line (Street, Building, Barangay)
                        </label>
                        <input
                          id="set-address-line"
                          type="text"
                          value={editAddressLine}
                          onChange={(e) => setEditAddressLine(e.target.value)}
                          placeholder="House / Unit No., Street, Barangay"
                          className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13.5px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {settingsError && (
                      <p className="text-[12.5px] font-medium text-[#8B261D]">
                        {settingsError}
                      </p>
                    )}
                    {settingsSavedMsg && (
                      <p className="text-[12.5px] font-medium text-[#13294B]">
                        {settingsSavedMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                    >
                      Save Account Settings
                    </button>
                  </form>
                )}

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
                  {authTab === 'signin' ? 'Sign In' : 'Create Account'}
                </h2>

                <div className="mt-4 flex gap-5 border-b border-[#13294B]/12 pb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signin');
                      setError('');
                    }}
                    className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                      authTab === 'signin'
                        ? 'text-[#13294B] underline underline-offset-4'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('create');
                      setError('');
                    }}
                    className={`text-[12px] font-medium uppercase tracking-[0.1em] ${
                      authTab === 'create'
                        ? 'text-[#13294B] underline underline-offset-4'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                  {authTab === 'create' && (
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
                    {authTab === 'signin' ? 'Sign In' : 'Create Account'}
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

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Ban,
  CheckCircle2,
  Package,
  Search,
  Truck,
  X,
} from 'lucide-react';
import {
  CompletedOrder,
  findOrderByTrackingCode,
  updateOrderStatus,
} from '../data/account';
import { formatRegionLabel } from '../data/locations';

interface TrackOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function TrackOrderModal({ open, onClose }: TrackOrderModalProps) {
  const [trackingInput, setTrackingInput] = useState('');
  const [foundOrder, setFoundOrder] = useState<CompletedOrder | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [cancelMessage, setCancelMessage] = useState('');
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    setTrackingInput('');
    setFoundOrder(null);
    setLookupError('');
    setCancelMessage('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setCancelMessage('');

    const trimmed = trackingInput.trim();
    if (!trimmed) {
      setLookupError('Please enter your Tracking Number (e.g. TRK-PH-123456).');
      setFoundOrder(null);
      return;
    }

    const match = findOrderByTrackingCode(trimmed);
    if (!match) {
      setLookupError(
        `No order matched tracking number "${trimmed}". Please verify the code from your confirmation email.`
      );
      setFoundOrder(null);
      return;
    }

    setFoundOrder(match);
  };

  const handleCancelUnshippedOrder = () => {
    if (!foundOrder || foundOrder.status !== 'ongoing') return;
    const updatedList = updateOrderStatus(foundOrder.orderNumber, 'cancelled');
    const updatedOrder =
      updatedList.find((o) => o.orderNumber === foundOrder.orderNumber) ?? {
        ...foundOrder,
        status: 'cancelled',
      };
    setFoundOrder(updatedOrder);
    setCancelMessage(
      `Order ${foundOrder.orderNumber} (${foundOrder.trackingCode}) has been cancelled before shipment.`
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Track Your Order"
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
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto bg-[#F9EEE0] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close track order window"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#13294B] hover:text-[#C98B5B]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
              Guest Order Lookup
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-[#13294B]">
              Track Order
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#13294B]/75">
              Enter your tracking number from your order confirmation to check
              dispatch status or cancel your order while it has not shipped yet.
            </p>

            {/* Tracking Input Form */}
            <form onSubmit={handleTrackSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="guest-tracking-input" className="sr-only">
                  Tracking Number
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#13294B]/45"
                  strokeWidth={1.6}
                />
                <input
                  id="guest-tracking-input"
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value.toUpperCase())}
                  placeholder="Enter Tracking Code (e.g. TRK-PH-123456)"
                  className="w-full border border-[#13294B]/25 bg-[#F9EEE0] py-2.5 pl-10 pr-3.5 font-mono text-[13.5px] text-[#13294B] placeholder:font-sans placeholder:text-[#13294B]/40 focus:border-[#13294B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#13294B] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d] whitespace-nowrap"
              >
                Track Order
              </button>
            </form>

            {lookupError && (
              <p className="mt-3 text-[13px] font-medium text-[#8B261D]">
                {lookupError}
              </p>
            )}

            {cancelMessage && (
              <div className="mt-4 flex items-center gap-2 border border-[#13294B]/15 bg-[#F3E4D0]/75 px-4 py-3 text-[13px] text-[#13294B]">
                <Ban className="h-4 w-4 shrink-0 text-[#8B261D]" />
                <span>{cancelMessage}</span>
              </div>
            )}

            {/* Found Order Details */}
            {foundOrder && (
              <div className="mt-6 space-y-4 border-t border-[#13294B]/12 pt-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border border-[#13294B]/12 bg-[#F3E4D0]/55 p-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                      {foundOrder.orderNumber}
                    </p>
                    <p className="mt-0.5 font-mono text-[15px] font-semibold text-[#13294B]">
                      {foundOrder.trackingCode}
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#13294B]/70">
                      Customer: {foundOrder.customerName}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                        foundOrder.status === 'ongoing'
                          ? 'text-[#C98B5B]'
                          : foundOrder.status === 'completed'
                            ? 'text-[#13294B]'
                            : 'text-[#8B261D]'
                      }`}
                    >
                      {foundOrder.status === 'ongoing' && (
                        <>
                          <Truck className="h-3.5 w-3.5" />
                          <span>Preparing · Not Shipped Yet</span>
                        </>
                      )}
                      {foundOrder.status === 'completed' && (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Delivered / Completed</span>
                        </>
                      )}
                      {foundOrder.status === 'cancelled' && (
                        <>
                          <Ban className="h-3.5 w-3.5" />
                          <span>Cancelled</span>
                        </>
                      )}
                    </span>
                    <p className="mt-1 text-[14px] font-semibold tabular-nums text-[#13294B]">
                      ₱{foundOrder.total.toLocaleString('en-PH')}
                    </p>
                  </div>
                </div>

                {/* Shipment Stage Indicator */}
                {foundOrder.status !== 'cancelled' && (
                  <div className="grid grid-cols-3 gap-2 text-center text-[11.5px]">
                    <div className="border-t-2 border-[#13294B] pt-2 font-medium text-[#13294B]">
                      01. Confirmed
                    </div>
                    <div className="border-t-2 border-[#C98B5B] pt-2 font-medium text-[#C98B5B]">
                      02.{' '}
                      {foundOrder.status === 'completed'
                        ? 'Packed'
                        : 'Preparing (Not Shipped)'}
                    </div>
                    <div
                      className={`border-t-2 pt-2 ${
                        foundOrder.status === 'completed'
                          ? 'border-[#13294B] font-medium text-[#13294B]'
                          : 'border-[#13294B]/18 text-[#13294B]/55'
                      }`}
                    >
                      03.{' '}
                      {foundOrder.status === 'completed'
                        ? 'Delivered'
                        : 'In Transit'}
                    </div>
                  </div>
                )}

                {/* Items & Delivery Summary */}
                <div className="space-y-3 border border-[#13294B]/12 p-4 text-[13px]">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C98B5B]">
                    <Package className="h-3.5 w-3.5" />
                    <span>Items in Order</span>
                  </div>
                  <ul className="space-y-1.5">
                    {foundOrder.items.map((item, idx) => (
                      <li
                        key={`${foundOrder.orderNumber}-${idx}`}
                        className="flex justify-between gap-2 text-[#13294B]"
                      >
                        <span>
                          {item.name} × {item.quantity}
                          {item.variant ? ` (${item.variant})` : ''}
                          {item.monogram ? ` · "${item.monogram}"` : ''}
                        </span>
                        <span className="tabular-nums">
                          ₱{(item.price * item.quantity).toLocaleString('en-PH')}
                        </span>
                      </li>
                    ))}
                    {foundOrder.freeCharmIncluded && (
                      <li className="flex justify-between text-[#C98B5B]">
                        <span>Free Charm ({foundOrder.freeCharmChoice})</span>
                        <span>₱0</span>
                      </li>
                    )}
                  </ul>

                  <div className="space-y-1 border-t border-[#13294B]/10 pt-3 text-[12.5px] text-[#13294B]/80">
                    <p>
                      <strong className="font-medium text-[#13294B]">
                        Branch:
                      </strong>{' '}
                      {foundOrder.selectedBranchLabel}
                    </p>
                    <p>
                      <strong className="font-medium text-[#13294B]">
                        Delivery Address:
                      </strong>{' '}
                      {foundOrder.deliveryAddress}
                      {foundOrder.city ? `, ${foundOrder.city}` : ''}
                      {foundOrder.province ? `, ${foundOrder.province}` : ''}
                      {foundOrder.region
                        ? `, ${formatRegionLabel(foundOrder.region)}`
                        : ''}{' '}
                      {foundOrder.deliveryPostalCode}
                    </p>
                  </div>
                </div>

                {/* Cancel Option When Not Shipped Yet */}
                {foundOrder.status === 'ongoing' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[#8B261D]/20 bg-[#F3E4D0]/45 px-4 py-3">
                    <p className="text-[12.5px] text-[#13294B]/80">
                      Item has not been shipped yet. You can still cancel this
                      order.
                    </p>
                    <button
                      type="button"
                      onClick={handleCancelUnshippedOrder}
                      className="rounded-full border border-[#8B261D]/60 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B261D] transition-colors hover:bg-[#8B261D] hover:text-[#F9EEE0]"
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

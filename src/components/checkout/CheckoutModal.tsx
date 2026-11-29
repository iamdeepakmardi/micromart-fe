import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { api } from '../../services/api';
import { CreditCard, CheckCircle2, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { Order, OrderStatus } from '../../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderComplete: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderComplete,
}) => {
  const { items, total, clearCart } = useCart();
  const { user, signIn, signUp } = useAuth();

  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Shipping inputs
  const [fullName, setFullName] = useState(user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Alex Rivera');
  const [address, setAddress] = useState('100 Brutalist Way, Suite 400, San Francisco');
  const [country, setCountry] = useState('United States');

  // Payment inputs (Stripe test card token)
  const cardToken = 'tok_visa';
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!user && api.getMode() === 'live') {
      setErrorMessage('Please sign in to complete your order, or use Quick Customer Login below.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setStep('processing');

    try {
      // 1. Create Order with primary product (reserves item)
      const primaryItem = items[0];
      const order = await api.createOrder(primaryItem.product.id, {
        name: items.length > 1 ? `${primaryItem.product.name} + ${items.length - 1} items` : primaryItem.product.name,
        price: total,
      });

      // 2. Submit payment
      await api.createPayment(order.id, cardToken);

      // 3. Mark completed
      order.status = OrderStatus.Complete;
      setCreatedOrder(order);
      clearCart();
      setStep('success');
      onOrderComplete(order);
    } catch (err: any) {
      let msg = err.message || 'Payment processing failed';
      if (msg.toLowerCase().includes('already reserved')) {
        msg = 'This item is currently reserved by another checkout in progress. Check Your Orders or try again shortly.';
      } else if (msg.toLowerCase().includes('not authorized')) {
        msg = 'Your session expired. Please sign in again to continue.';
      }
      setErrorMessage(msg);
      setStep('details');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="CHECKOUT" maxWidth="max-w-2xl">
      {step === 'details' && (
        <form onSubmit={handleCheckoutSubmit} className="space-y-5 sm:space-y-6">
          {!user && api.getMode() === 'live' && (
            <div className="bg-[#FFE600] border-2 border-black p-3 font-mono text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-[2px_2px_0px_0px_#000]">
              <div>
                <span className="font-bold uppercase block">Sign In Required</span>
                <span className="text-[11px] text-neutral-800">Sign in to place your order and track your delivery.</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setErrorMessage('');
                  try {
                    await signIn('admin', 'password');
                  } catch {
                    try {
                      await signUp({
                        email: 'customer1@micromart.test',
                        username: 'customer1',
                        password: 'password',
                        firstName: 'Customer',
                        lastName: 'One',
                      });
                    } catch (e: any) {
                      setErrorMessage(e.message || 'Auto-login failed');
                    }
                  }
                }}
                className="neo-btn bg-black text-[#FFE600] text-xs px-3 py-1 shrink-0 font-bold cursor-pointer"
              >
                1-Click Sign In
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="bg-[#FB7185] border-2 border-black p-3 font-mono text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] animate-slide-down">
              ✕ {errorMessage}
            </div>
          )}

          {/* Shipping Address */}
          <div className="space-y-3">
            <h3 className="font-mono font-bold text-xs uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
              <span>01. Shipping Address</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Country</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3 pt-4 border-t-2 border-black/10">
            <h3 className="font-mono font-bold text-xs uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
              <span>02. Payment Method</span>
            </h3>

            <div className="bg-white border-2 border-black p-3 sm:p-3.5 shadow-[3px_3px_0px_0px_#000] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                  <span className="font-mono font-bold text-xs uppercase">Credit / Debit Card</span>
                </div>
                <span className="bg-[#FFE600] px-2 py-0.5 text-[10px] font-mono font-bold border border-black">
                  TEST CARD
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-neutral-600 uppercase mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1 text-[10px] sm:text-[11px] font-mono text-neutral-600">
                <ShieldCheck className="w-4 h-4 text-green-700 shrink-0" />
                <span>256-bit encrypted checkout powered by Stripe</span>
              </div>
            </div>
          </div>

          {/* Order Summary & Submit */}
          <div className="bg-[#FAFAF9] border-2 border-black p-3.5 sm:p-4 space-y-2.5">
            <div className="flex justify-between font-mono text-sm sm:text-base font-black">
              <span>ORDER TOTAL:</span>
              <span>${total.toFixed(2)} USD</span>
            </div>
            <p className="text-[11px] text-neutral-600 font-sans">
              Free express shipping included. Covered by our 30-day return policy.
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
            <Button variant="outline" type="button" onClick={onClose} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="primary" type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto justify-center">
              <span>Place Order • ${total.toFixed(2)}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      )}

      {step === 'processing' && (
        <div className="py-10 sm:py-12 text-center space-y-4 animate-fade-in">
          <Loader2 className="w-12 h-12 mx-auto animate-spin text-black stroke-[2.5]" />
          <h3 className="font-mono font-black text-base sm:text-lg uppercase">
            COMPLETING YOUR ORDER
          </h3>
          <p className="font-mono text-xs text-neutral-600 max-w-sm mx-auto px-2">
            Confirming stock availability and securely processing your payment...
          </p>
        </div>
      )}

      {step === 'success' && createdOrder && (
        <div className="py-4 sm:py-6 text-center space-y-4 sm:space-y-5 animate-fade-in">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#86EFAC] border-3 border-black shadow-[4px_4px_0px_0px_#000] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-black stroke-[2.5]" />
          </div>

          <div>
            <h3 className="font-mono font-black text-xl sm:text-2xl uppercase">ORDER CONFIRMED!</h3>
            <p className="font-mono text-xs text-neutral-600 mt-1 break-all px-2">
              Order Number: <span className="font-bold text-black">{createdOrder.id}</span>
            </p>
          </div>

          <div className="bg-white border-2 border-black p-3.5 sm:p-4 text-left font-mono text-xs max-w-md mx-auto shadow-[3px_3px_0px_0px_#000] space-y-2">
            <div className="flex justify-between pb-2 border-b border-black/10">
              <span className="text-neutral-500">Status</span>
              <span className="font-black text-green-700 uppercase">CONFIRMED & PAID</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-black/10">
              <span className="text-neutral-500">Item</span>
              <span className="font-bold truncate max-w-[180px] sm:max-w-[200px]">{createdOrder.ticket.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Total Paid</span>
              <span className="font-black">${createdOrder.ticket.price.toFixed(2)}</span>
            </div>
          </div>

          <div className="pt-2 sm:pt-4 flex justify-center">
            <Button variant="primary" onClick={onClose} className="w-full sm:w-auto">
              Continue Shopping
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

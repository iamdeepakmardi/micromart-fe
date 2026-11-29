import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { api } from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { Package, Clock, Ban, RefreshCw } from 'lucide-react';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await api.cancelOrder(orderId);
      await fetchOrders();
    } catch (err) {
      console.error('Failed to cancel order', err);
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.Complete:
        return <Badge variant="mint">COMPLETE</Badge>;
      case OrderStatus.Created:
        return <Badge variant="yellow">PROCESSING</Badge>;
      case OrderStatus.AwaitingPayment:
        return <Badge variant="lavender">PENDING PAYMENT</Badge>;
      case OrderStatus.Cancelled:
        return <Badge variant="pink">CANCELLED</Badge>;
      default:
        return <Badge variant="white">{status}</Badge>;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="YOUR ORDERS" maxWidth="max-w-3xl">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b-2 border-black/10 gap-2">
          <p className="font-mono text-xs text-neutral-600">
            Track your recent orders, delivery status, and active reservations.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrders}
            disabled={isLoading}
            className="py-1 px-2.5 text-[11px] self-start sm:self-auto shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Package className="w-12 h-12 mx-auto text-neutral-400 stroke-[1.5]" />
            <h4 className="font-mono font-bold text-sm uppercase">No orders yet</h4>
            <p className="text-xs text-neutral-600 font-sans max-w-xs mx-auto">
              Once you place an order, you’ll be able to track its status and details right here.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto overscroll-contain pr-1">
            {orders.map((order) => {
              const isCreated = order.status === OrderStatus.Created;
              const expiresDate = new Date(order.expiresAt);
              const isExpired = Date.now() > expiresDate.getTime();

              return (
                <div
                  key={order.id}
                  className="bg-white border-2 border-black p-3.5 sm:p-4 shadow-[3px_3px_0px_0px_#000] space-y-3 hover:translate-x-[-1px] transition-transform"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-black text-xs sm:text-sm text-black break-all">
                        {order.id}
                      </span>
                      {getStatusBadge(order.status)}
                    </div>
                    <span className="font-mono text-[10px] sm:text-[11px] text-neutral-500">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Recent'}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-black/10">
                    <div>
                      <p className="font-mono font-bold text-xs text-black">
                        {order.ticket?.name || order.ticket?.title || `Item #${order.ticket?.id}`}
                      </p>
                      <p className="font-mono text-xs font-black text-neutral-800">
                        Amount: ${(order.ticket?.price || 0).toFixed(2)} USD
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
                      {isCreated && !isExpired && (
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-amber-700 bg-amber-50 px-2 py-1 border border-amber-300">
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                          <span>Reserved (15m hold)</span>
                        </div>
                      )}

                      {order.status !== OrderStatus.Cancelled && (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={cancellingId === order.id}
                          onClick={() => handleCancelOrder(order.id)}
                          className="py-1 px-2.5 text-xs w-full sm:w-auto justify-center"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Cancel Order</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};

import { useMemo, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import buildClient from '../../api/build-client';

const STATUS_BADGE = {
  complete: { label: 'Complete', className: 'bg-success' },
  cancelled: { label: 'Cancelled', className: 'bg-danger' },
  created: { label: 'Pending Payment', className: 'bg-warning text-dark' },
  'awaiting:payment': {
    label: 'Awaiting Payment',
    className: 'bg-info text-dark',
  },
};

const OrderIndex = ({ orders: initialOrders = [], currentUser }) => {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((order) => order.status === filter);
  }, [orders, filter]);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      created: orders.filter((o) => o.status === 'created').length,
      complete: orders.filter((o) => o.status === 'complete').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };
  }, [orders]);

  const handleCancelOrder = async (orderId) => {
    try {
      setError(null);
      setCancellingId(orderId);
      await axios.delete(`/api/orders/${orderId}`);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: 'cancelled' } : order,
        ),
      );
    } catch (err) {
      const msg =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        'Could not cancel order';
      setError(msg);
    } finally {
      setCancellingId(null);
    }
  };

  if (!currentUser) {
    return (
      <div className="container mt-4">
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h4 className="fw-semibold mb-2">Sign in to view your orders</h4>
            <p className="text-muted mb-3">
              You need an account session to track your ticket orders and payments.
            </p>
            <Link href="/auth/signin" className="btn btn-primary">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">My Orders</h1>
          <p className="text-muted mb-0">
            Track your active reservations, completed purchases, and cancelled orders.
          </p>
        </div>
        <Link href="/" className="btn btn-outline-primary">
          Browse Tickets
        </Link>
      </div>

      <ul className="nav nav-pills mb-4 gap-2">
        {[
          { key: 'all', label: `All (${counts.all})` },
          { key: 'created', label: `Pending (${counts.created})` },
          { key: 'complete', label: `Completed (${counts.complete})` },
          { key: 'cancelled', label: `Cancelled (${counts.cancelled})` },
        ].map((tab) => (
          <li key={tab.key} className="nav-item">
            <button
              type="button"
              className={`nav-link ${filter === tab.key ? 'active' : 'bg-white border'}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      {error && <div className="alert alert-danger">{error}</div>}

      {filteredOrders.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h5 className="fw-semibold mb-2">No orders found</h5>
            <p className="text-muted mb-3">
              {filter === 'all'
                ? 'You have not placed any orders yet.'
                : `You have no ${filter} orders.`}
            </p>
            <Link href="/" className="btn btn-primary">
              Find Tickets
            </Link>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 g-4">
          {filteredOrders.map((order) => {
            const badge = STATUS_BADGE[order.status] || {
              label: order.status,
              className: 'bg-secondary',
            };
            const isExpired =
              order.status === 'created' &&
              new Date(order.expiresAt).getTime() <= Date.now();

            return (
              <div key={order.id} className="col">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <span className={`badge ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="fs-5 fw-bold text-dark">
                        ${Number(order.ticket?.price || 0).toFixed(2)}
                      </span>
                    </div>

                    <h5 className="card-title fw-semibold mb-1">
                      {order.ticket?.title || 'Ticket'}
                    </h5>
                    <p className="text-muted small mb-3 font-monospace">
                      Order #{order.id}
                    </p>

                    <div className="mt-auto d-flex gap-2">
                      <Link
                        href="/orders/[orderId]"
                        as={`/orders/${order.id}`}
                        className={`btn btn-sm flex-grow-1 ${
                          order.status === 'created' && !isExpired
                            ? 'btn-primary'
                            : 'btn-outline-secondary'
                        }`}
                      >
                        {order.status === 'created' && !isExpired
                          ? 'Complete Payment'
                          : 'View Details'}
                      </Link>

                      {order.status === 'created' && (
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={() => handleCancelOrder(order.id)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          {cancellingId === order.id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

OrderIndex.getInitialProps = async (context) => {
  const client = buildClient(context);
  try {
    const { data } = await client.get('/api/orders');
    return { orders: data };
  } catch (err) {
    return { orders: [] };
  }
};

export default OrderIndex;

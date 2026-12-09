import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import StripeCheckout from 'react-stripe-checkout';
import buildClient from '../../api/build-client';
import useRequest from '../../hooks/use-request';

const STRIPE_PUBLISHABLE_KEY =
  'pk_test_51TNRvBGgkf1EMC7lYyqABUNxTI6xaP0CPDENDZdoDqRcsHVENZREwLfcSUgy4DhknPi0n5KdpASJZ7hU7usTK13G00eKKUJNBN';

const OrderShow = ({ order, currentUser }) => {
  const [timeLeft, setTimeLeft] = useState(() => {
    if (!order) return 0;
    const msLeft = new Date(order.expiresAt) - new Date();
    return Math.max(0, Math.round(msLeft / 1000));
  });
  const [status, setStatus] = useState(order?.status || 'created');
  const [cancelling, setCancelling] = useState(false);

  const { doRequest, errors } = useRequest({
    url: '/api/payments',
    method: 'post',
    body: {
      orderId: order?.id,
    },
    onSuccess: () => setStatus('complete'),
  });

  useEffect(() => {
    if (!order || status !== 'created') {
      return;
    }

    const findTimeLeft = () => {
      const msLeft = new Date(order.expiresAt) - new Date();
      setTimeLeft(Math.max(0, Math.round(msLeft / 1000)));
    };

    findTimeLeft();
    const timerId = setInterval(findTimeLeft, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, [order, status]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      await axios.delete(`/api/orders/${order.id}`);
      setStatus('cancelled');
    } finally {
      setCancelling(false);
    }
  };

  if (!order) {
    return (
      <div className="container mt-4">
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h4 className="fw-semibold mb-2">Order not found</h4>
            <p className="text-muted mb-3">
              We could not find this order or you do not have access to it.
            </p>
            <Link href="/orders" className="btn btn-primary me-2">
              My Orders
            </Link>
            <Link href="/" className="btn btn-outline-secondary">
              Browse Tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'complete') {
    return (
      <div className="container mt-4">
        <div className="mx-auto" style={{ maxWidth: '520px' }}>
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 text-center">
              <span className="badge bg-success mb-3 px-3 py-2">Complete</span>
              <h2 className="h4 fw-bold mb-2">Payment Successful!</h2>
              <p className="text-muted mb-4">
                Your order for <strong>{order.ticket?.title}</strong> ($
                {Number(order.ticket?.price || 0).toFixed(2)}) is confirmed.
              </p>
              <div className="d-flex justify-content-center gap-2">
                <Link href="/orders" className="btn btn-primary">
                  View My Orders
                </Link>
                <Link href="/" className="btn btn-outline-secondary">
                  Browse Tickets
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'cancelled' || timeLeft <= 0) {
    return (
      <div className="container mt-4">
        <div className="mx-auto" style={{ maxWidth: '520px' }}>
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 text-center">
              <span className="badge bg-danger mb-3 px-3 py-2">Cancelled</span>
              <h2 className="h4 fw-bold mb-2">Your order has been cancelled</h2>
              <p className="text-muted mb-4">
                {status === 'cancelled'
                  ? 'This order was cancelled and the ticket is available again.'
                  : 'The 30-second reservation timer expired before payment was completed.'}
              </p>
              <div className="d-flex justify-content-center gap-2">
                <Link href="/" className="btn btn-primary">
                  Browse Tickets
                </Link>
                <Link href="/orders" className="btn btn-outline-secondary">
                  My Orders
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.min(100, Math.round((timeLeft / 30) * 100));

  return (
    <div className="container mt-4">
      <div className="mx-auto" style={{ maxWidth: '520px' }}>
        <Link href="/orders" className="text-decoration-none text-muted small d-inline-block mb-3">
          &larr; Back to My Orders
        </Link>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="badge bg-warning text-dark">Pending Payment</span>
              <span className="fs-4 fw-bold text-primary">
                ${Number(order.ticket?.price || 0).toFixed(2)}
              </span>
            </div>

            <h1 className="h3 fw-bold mb-1">
              Purchasing {order.ticket?.title}
            </h1>
            <p className="text-muted small font-monospace mb-4">
              Order #{order.id}
            </p>

            <div className="alert alert-info mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Time left to pay</span>
                <strong>{timeLeft} seconds</strong>
              </div>
              <div className="progress" style={{ height: '6px' }}>
                <div
                  className={`progress-bar ${timeLeft <= 10 ? 'bg-danger' : 'bg-info'}`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {errors}

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4">
              <StripeCheckout
                token={({ id }) => doRequest({ token: id })}
                stripeKey={STRIPE_PUBLISHABLE_KEY}
                amount={(order.ticket?.price || 0) * 100}
                email={currentUser?.email}
                name="GitTix"
                description={order.ticket?.title}
              />

              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="btn btn-outline-danger"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

OrderShow.getInitialProps = async (context) => {
  const { orderId } = context.query;
  const client = buildClient(context);

  try {
    const { data } = await client.get(`/api/orders/${orderId}`);
    return { order: data };
  } catch (err) {
    return { order: null };
  }
};

export default OrderShow;

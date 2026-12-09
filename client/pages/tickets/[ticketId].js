import Link from 'next/link';
import Router from 'next/router';
import buildClient from '../../api/build-client';
import useRequest from '../../hooks/use-request';

const TicketShow = ({ ticket, currentUser }) => {
  const { doRequest, errors } = useRequest({
    url: '/api/orders',
    method: 'post',
    body: {
      ticketId: ticket?.id,
    },
    onSuccess: (order) =>
      Router.push('/orders/[orderId]', `/orders/${order.id}`),
  });

  if (!ticket) {
    return (
      <div className="container mt-4">
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h4 className="fw-semibold mb-2">Ticket not found</h4>
            <p className="text-muted mb-3">
              This ticket may have been removed or does not exist.
            </p>
            <Link href="/" className="btn btn-primary">
              Back to Tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isReserved = Boolean(ticket.orderId);

  return (
    <div className="container mt-4">
      <div className="mx-auto" style={{ maxWidth: '540px' }}>
        <Link href="/" className="text-decoration-none text-muted small d-inline-block mb-3">
          &larr; Back to Tickets
        </Link>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span
                className={`badge ${
                  isReserved
                    ? 'bg-danger-subtle text-danger border border-danger-subtle'
                    : 'bg-success-subtle text-success border border-success-subtle'
                }`}
              >
                {isReserved ? 'Reserved' : 'Available'}
              </span>
              <span className="fs-4 fw-bold text-primary">
                ${Number(ticket.price).toFixed(2)}
              </span>
            </div>

            <h1 className="h3 fw-bold mb-3">{ticket.title}</h1>

            <div className="alert alert-light border small text-muted mb-4">
              Clicking <strong>Purchase</strong> reserves this ticket for{' '}
              <strong>30 seconds</strong> while you complete checkout.
            </div>

            {errors}

            {!currentUser ? (
              <Link href="/auth/signin" className="btn btn-primary w-100">
                Sign In to Purchase
              </Link>
            ) : (
              <button
                type="button"
                disabled={isReserved}
                onClick={() => doRequest()}
                className="btn btn-primary w-100"
              >
                {isReserved ? 'Ticket Currently Reserved' : 'Purchase Ticket'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

TicketShow.getInitialProps = async (context) => {
  const { ticketId } = context.query;
  const client = buildClient(context);

  try {
    const { data } = await client.get(`/api/tickets/${ticketId}`);
    return { ticket: data };
  } catch (err) {
    return { ticket: null };
  }
};

export default TicketShow;

import { useState } from 'react';
import Link from 'next/link';
import Router from 'next/router';
import useRequest from '../../hooks/use-request';

const NewTicket = ({ currentUser }) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const { doRequest, errors } = useRequest({
    url: '/api/tickets',
    method: 'post',
    body: {
      title,
      price,
    },
    onSuccess: () => Router.push('/'),
  });

  const onSubmit = (event) => {
    event.preventDefault();
    doRequest();
  };

  const onBlur = () => {
    const value = parseFloat(price);
    if (isNaN(value)) {
      return;
    }
    setPrice(value.toFixed(2));
  };

  if (!currentUser) {
    return (
      <div className="container mt-4">
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h4 className="fw-semibold mb-2">Sign in to sell a ticket</h4>
            <p className="text-muted mb-3">
              You must be signed in before listing a ticket.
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
      <div className="mx-auto" style={{ maxWidth: '520px' }}>
        <Link href="/" className="text-decoration-none text-muted small d-inline-block mb-3">
          &larr; Back to Tickets
        </Link>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h1 className="h3 fw-bold mb-1">Sell a Ticket</h1>
            <p className="text-muted small mb-4">
              List your ticket on GitTix for buyers to reserve and purchase.
            </p>

            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Rock Concert VIP"
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Price</label>
                <div className="input-group">
                  <span className="input-group-text">$</span>
                  <input
                    value={price}
                    onBlur={onBlur}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="form-control"
                  />
                </div>
              </div>

              {errors}

              <div className="d-flex gap-2 mt-4">
                <button className="btn btn-primary flex-grow-1">
                  Create Ticket
                </button>
                <Link href="/" className="btn btn-outline-secondary">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewTicket;

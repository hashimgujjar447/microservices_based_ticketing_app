import { useMemo, useState } from 'react';
import Link from 'next/link';
import buildClient from '../api/build-client';

const LandingPage = ({ tickets = [], currentUser }) => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const availableTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = tickets.filter((ticket) => {
      if (ticket.orderId) return false;
      if (!query) return true;
      return ticket.title.toLowerCase().includes(query);
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [tickets, search, sortBy]);

  return (
    <div className="container mt-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Available Tickets</h1>
          <p className="text-muted mb-0">
            Browse unreserved tickets and lock yours in 30 seconds.
          </p>
        </div>

        {currentUser && (
          <Link href="/tickets/new" className="btn btn-primary">
            + Sell a Ticket
          </Link>
        )}
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <input
                type="search"
                className="form-control"
                placeholder="Search tickets by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {availableTickets.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h5 className="fw-semibold mb-2">No available tickets found</h5>
            <p className="text-muted mb-3">
              {search
                ? 'Try clearing your search filter.'
                : 'Check back soon or list a ticket for sale.'}
            </p>
            {currentUser && !search && (
              <Link href="/tickets/new" className="btn btn-outline-primary">
                Sell a Ticket
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {availableTickets.map((ticket) => (
            <div key={ticket.id} className="col">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="badge bg-success-subtle text-success border border-success-subtle">
                      Available
                    </span>
                    <span className="fs-5 fw-bold text-primary">
                      ${Number(ticket.price).toFixed(2)}
                    </span>
                  </div>
                  <h5 className="card-title fw-semibold mb-3">
                    {ticket.title}
                  </h5>
                  <div className="mt-auto pt-2">
                    <Link
                      href="/tickets/[ticketId]"
                      as={`/tickets/${ticket.id}`}
                      className="btn btn-outline-primary w-100"
                    >
                      View & Purchase
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

LandingPage.getInitialProps = async (context) => {
  const client = buildClient(context);
  try {
    const { data } = await client.get('/api/tickets');
    return { tickets: data };
  } catch (err) {
    return { tickets: [] };
  }
};

export default LandingPage;

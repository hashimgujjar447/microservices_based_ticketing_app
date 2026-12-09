import Link from 'next/link';
import { useRouter } from 'next/router';

const Header = ({ currentUser }) => {
  const router = useRouter();

  const navItems = [
    { label: 'Tickets', href: '/' },
    currentUser && { label: 'Sell Tickets', href: '/tickets/new' },
    currentUser && { label: 'My Orders', href: '/orders' },
  ].filter(Boolean);

  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" href="/">
          <span className="badge bg-primary rounded-pill">GT</span>
          <span>GitTix</span>
        </Link>

        <ul className="navbar-nav me-auto mb-0 ms-3">
          {navItems.map(({ label, href }) => {
            const isActive = router.pathname === href;
            return (
              <li key={href} className="nav-item">
                <Link
                  className={`nav-link ${isActive ? 'active fw-semibold' : ''}`}
                  href={href}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="d-flex align-items-center gap-2">
          {currentUser ? (
            <>
              <span className="text-light small opacity-75 d-none d-sm-inline me-2">
                {currentUser.email}
              </span>
              <Link className="btn btn-outline-light btn-sm" href="/auth/signout">
                Sign Out
              </Link>
            </>
          ) : (
            <>
              <Link className="btn btn-outline-light btn-sm" href="/auth/signin">
                Sign In
              </Link>
              <Link className="btn btn-primary btn-sm" href="/auth/signup">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;

import { useState } from 'react';
import Link from 'next/link';
import Router from 'next/router';
import useRequest from '../../hooks/use-request';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { doRequest, errors } = useRequest({
    url: '/api/users/signin',
    method: 'post',
    body: {
      email,
      password,
    },
    onSuccess: () => Router.push('/'),
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    await doRequest();
  };

  return (
    <div className="container mt-5">
      <div className="mx-auto" style={{ maxWidth: '440px' }}>
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h1 className="h3 fw-bold mb-1">Sign In</h1>
            <p className="text-muted small mb-4">
              Welcome back to GitTix.
            </p>

            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="you@example.com"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                />
              </div>

              {errors}

              <button className="btn btn-primary w-100 mt-2">Sign In</button>
            </form>

            <div className="text-center mt-3 small text-muted">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup">Sign Up</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;

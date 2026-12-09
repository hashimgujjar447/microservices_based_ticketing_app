import { useEffect } from 'react';
import Router from 'next/router';
import useRequest from '../../hooks/use-request';

const SignOut = () => {
  const { doRequest } = useRequest({
    url: '/api/users/signout',
    method: 'post',
    body: {},
    onSuccess: () => Router.push('/'),
  });

  useEffect(() => {
    doRequest();
  }, []);

  return (
    <div className="container mt-5">
      <div className="mx-auto" style={{ maxWidth: '400px' }}>
        <div className="card border-0 shadow-sm text-center p-4">
          <div className="card-body">
            <h5 className="fw-semibold mb-1">Signing you out...</h5>
            <p className="text-muted small mb-0">Redirecting back to GitTix.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignOut;

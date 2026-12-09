import 'bootstrap/dist/css/bootstrap.css';
import buildClient from '../api/build-client';
import Header from '../components/header';

const AppComponent = ({ Component, pageProps, currentUser }) => {
  return (
    <div className="min-vh-100 bg-light">
      <Header currentUser={currentUser} />
      <main className="pb-5">
        <Component {...pageProps} currentUser={currentUser} />
      </main>
    </div>
  );
};

AppComponent.getInitialProps = async appContext => {
  const client = buildClient(appContext.ctx);
  let data = { currentUser: null };
  try {
    const response = await client.get('/api/users/current-user');
    data = response.data;
  } catch (err) {}

  let pageProps = {};
  if (appContext.Component.getInitialProps) {
    pageProps = await appContext.Component.getInitialProps(appContext.ctx);
  }

  return {
    pageProps,
    ...data
  };
};

export default AppComponent;

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import App from './App.jsx';
import store from './store/index.js';
import './index.css';
import { injectStore } from './utils/axiosInstance.js';



injectStore(store);

const queryClient = new QueryClient();

const Root = () => {
  

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <App />
        </Router>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </Provider>
  );
}


ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
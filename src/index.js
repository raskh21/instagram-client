import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import InstagramClient from './InstagramClient';  // توجه: بدون n نوشتید
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <InstagramClient />
  </React.StrictMode>
);

reportWebVitals();
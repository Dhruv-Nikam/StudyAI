import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { StudyProvider } from './context/StudyContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StudyProvider>
      <App />
      <ToastContainer theme="dark" position="bottom-right" autoClose={2500} />
    </StudyProvider>
  </React.StrictMode>,
);

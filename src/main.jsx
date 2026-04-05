import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import App from './App';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: '#800020', // maroon
            colorPrimaryBg: '#4a0e1c',
            colorLink: '#ff69b4',    // rose
            colorBgBase: '#0a0a0a',  // blackish
            colorTextBase: '#f5f5f5', // white
            borderRadius: 12,
          },
          components: {
            Button: {
              colorPrimary: '#ff69b4',
              algorithm: true,
            },
          },
        }}
      >
        <App />
      </ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>
);
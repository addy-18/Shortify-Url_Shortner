import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashBoard';
import AnalyticsPage from './pages/LinkStats';
import NotFoundPage from './pages/NotFound';
import useAuthRestore from './hooks/useAuthRestore.js';
import Loader from './components/Loader';
import './App.css';
import AboutUs from './pages/AboutUs';
import PrivateRoute from './components/PrivateRoute';
import OpenRoute from './components/OpenRoute';

function App() {
  const { authResolved } = useAuthRestore();
  
    if(!authResolved) return <div className='h-screen flex justify-center items-center bg-gray-950'>
      <Loader />
    </div>;

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={
          <OpenRoute>
            <AuthPage />
          </OpenRoute>
        } 
          />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } />
        <Route path="/links/:id/analytics" element={
          <PrivateRoute>
            <AnalyticsPage />
          </PrivateRoute>
          } />
        <Route path="/about" element={<AboutUs/>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
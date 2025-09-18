// src/pages/AuthPage.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { login as apiLogin, register as apiRegister } from '../api/user.api';
import { setCredentials, setLoading, setError } from '../slices/authSlice';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isRegister = mode === 'register';

  const resetLocal = () => {
    setLocalError(null);
    dispatch(setError(null));
  };

  const validate = () => {
    resetLocal();
    if (!email || !password) {
      setLocalError('Email and password are required.');
      return false;
    }
    if (isRegister) {
      if (!name) {
        setLocalError('Name is required for registration.');
        return false;
      }
      if (password.length < 6) {
        setLocalError('Password must be at least 6 characters.');
        return false;
      }
      if (password !== confirm) {
        setLocalError('Passwords do not match.');
        return false;
      }
    }
    return true;
  };

  const handleSuccess = (data) => {
    // data expected { accessToken, user? }
    const token = data?.accessToken ?? null;
    const user = data?.user ?? null;
    dispatch(setCredentials({ accessToken: token, user }));
    dispatch(setLoading(false));
    
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!validate()) return;

    dispatch(setLoading(true));
    setLocalError(null);
    try {
      if (isRegister) {
        const data = await apiRegister({ username: name.trim(), email: email.trim(), password });
        handleSuccess(data);
      } else {
        const data = await apiLogin({ email: email.trim(), password });
        handleSuccess(data);
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Auth error', err);
      const msg = err?.response?.data?.message || err?.message || 'Authentication failed';
      dispatch(setError(msg));
      setLocalError(msg);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06070d] via-[#03040a] to-black text-slate-100 antialiased">
      <NavBar />

      <main className="max-w-4xl mx-auto px-6 py-16">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid gap-10 lg:grid-cols-2 items-center"
        >
          {/* Left: Marketing / Hero */}
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Welcome to <span className="text-indigo-400">Shortify</span>
            </h1>
            <p className="text-slate-300 max-w-lg">
              Create short links instantly and manage them in your dashboard. Sign up for custom aliases and analytics.
              We keep refresh tokens in HttpOnly cookies for better security.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setMode('login')}
                className={`px-4 py-2 rounded-lg text-sm ${mode === 'login' ? 'bg-violet-700 text-white' : 'border border-white/10 text-slate-200'}`}
              >
                Login
              </button>
              <button
                onClick={() => setMode('register')}
                className={`px-4 py-2 rounded-lg text-sm ${mode === 'register' ? 'bg-violet-700 text-white' : 'border border-white/10 text-slate-200'}`}
              >
                Register
              </button>
            </div>
          </div>

          {/* Right: Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="p-6 rounded-2xl shadow-2xl bg-white/5 backdrop-blur-md border border-white/6"
          >
            <h3 className="text-lg font-semibold mb-4">{isRegister ? 'Create an account' : 'Sign in to your account'}</h3>

            <form onSubmit={handleSubmit} className="space-y-3">
              {isRegister && (
                <div>
                  <label className="text-sm text-slate-300">Full name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full mt-2 px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    aria-label="Full name"
                  />
                </div>
              )}

              <div>
                <label className="text-sm text-slate-300">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full mt-2 px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  aria-label="Email"
                  type="email"
                />
              </div>

              <div>
                <label className="text-sm text-slate-300">Password</label>
                <div className="relative mt-2">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    aria-label="Password"
                    type={showPassword ? 'text' : 'password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-3 text-slate-300 text-xs"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label className="text-sm text-slate-300">Confirm password</label>
                  <input
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full mt-2 px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    aria-label="Confirm password"
                    type={showPassword ? 'text' : 'password'}
                  />
                </div>
              )}

              {(localError || '') && <div className="text-sm text-rose-400">{localError}</div>}

              <div className="flex items-center justify-between mt-2">
                <button
                  type="submit"
                  className="px-4 py-3 rounded-lg bg-violet-700 text-white text-sm font-medium shadow hover:brightness-105"
                >
                  {isRegister ? 'Create account' : 'Sign in'}
                </button>

                <div className="text-sm text-slate-400">
                  {isRegister ? (
                    <button type="button" onClick={() => { setMode('login'); resetLocal(); }} className="underline">
                      Already have an account?
                    </button>
                  ) : (
                    <button type="button" onClick={() => { setMode('register'); resetLocal(); }} className="underline">
                      Create an account
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="mt-4 text-xs text-slate-500">
              By continuing you agree to the <span className="text-indigo-400">Shortify</span> terms.
            </div>
          </motion.div>
        </motion.section>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { logout as logoutAction } from '../slices/authSlice';
import { logout as apiLogout } from '../api/user.api';

/**
 * NavBar - glassmorphism, pill-shaped center bar similar to provided image.
 * - Shows logo on left, nav items on right.
 * - Shows user initials & logout when authenticated.
 */
export default function NavBar() {
  const auth = useSelector((s) => s.auth);
  const isAuthenticated = Boolean(auth?.accessToken);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const initials = auth?.user?.name
    ? auth.user.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()
    : '';

  const handleLogout = async () => {
    try {
      // call API to clear refresh cookie server-side (optional)
      if (apiLogout) {
        await apiLogout();
      }
    } catch (err) {
      // ignore network error, still proceed with local logout
      console.warn('Logout API failed', err);
    } finally {
      dispatch(logoutAction());
      navigate('/auth');
    }
  };

  return (
    <header className="w-full py-6 ">
      <div className="max-w-6xl mx-auto px-6">
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative"
          aria-label="Main navigation"
        >
          {/* Centered pill container */}
          <div className="mx-auto max-w-4xl">
            <div
              className="flex items-center justify-between px-6 py-2 rounded-full bg-white/3
                        backdrop-filter backdrop-blur-lg bg-opacity-20 border border-white/10
                         shadow-[0_8px_30px_rgba(2,6,23,0.6)]"
            >
              {/* Left: Logo */}
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-full
                            bg-violet-700 text-white
                             shadow-md text-sm font-semibold"
                  aria-hidden
                >
                  {/* simple icon */}
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 12c0-4 4-8 8-8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20 12c0 4-4 8-8 8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="12" r="2.2" fill="white" />
                  </svg>
                </div>

                <div className="flex flex-col leading-none">
                  <span className="text-white font-semibold">Shortify</span>
                  <span className="text-xs text-slate-300 -mt-0.5">URL Shortener</span>
                </div>
              </div>

              {/* Right: nav links */}
              <div className="hidden sm:flex items-center gap-6">
                <Link to="/" className="text-sm text-slate-200 hover:text-white">Home</Link>
                <Link
                  to="/about"
                  className="text-sm text-slate-200 hover:text-white"
                >
                  About
                </Link>

                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="px-3 py-1 rounded-md text-sm bg-indigo-600/90 text-white hover:scale-[1.01] transition"
                    >
                      Dashboard
                    </Link>

                    {/* user avatar */}
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full bg-slate-800/60 border border-white/6 text-sm flex items-center justify-center text-slate-100"
                        title={auth.user?.name || 'User'}
                      >
                        {initials || 'U'}
                      </div>
                      <button
                        onClick={handleLogout}
                        className="text-sm text-slate-200 hover:text-white"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link to="/auth" className="px-3 py-1 rounded-md border border-white/8 text-sm text-slate-200 hover:bg-slate-800/30">
                      Login
                    </Link>
                    <Link to="/auth" className="px-3 py-1 rounded-md bg-violet-700 text-white text-sm">Sign up</Link>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <div className="sm:hidden flex items-center">
                <button
                  onClick={() => setOpen(v => !v)}
                  className="p-2 rounded-md bg-white/4 hover:bg-white/6"
                  aria-label="Toggle menu"
                >
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                    <path d="M4 7h16M4 12h16M4 17h16" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Mobile dropdown */}
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="mt-3 rounded-lg bg-white/4 backdrop-blur-md border border-white/6 p-4 sm:hidden"
              >
                <div className="flex flex-col gap-3">
                  <Link to="/" onClick={() => setOpen(false)} className="text-slate-200">Home</Link>
                  <a href="https://docs.example.com" className="text-slate-200">Docs</a>
                  {isAuthenticated ? (
                    <>
                      <Link to="/dashboard" onClick={() => setOpen(false)} className="text-slate-200">Dashboard</Link>
                      <button onClick={handleLogout} className="text-slate-200 text-left">Logout</button>
                    </>
                  ) : (
                    <Link to="/auth" onClick={() => setOpen(false)} className="text-slate-200">Login / Sign up</Link>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </motion.nav>
      </div>
    </header>
  );
}

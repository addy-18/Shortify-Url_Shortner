// src/pages/HomePage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import NavBar from '../components/NavBar';
import Beams from '../components/Beams'
import UrlForm from '../components/UrlForm';

export default function HomePage() {
  const auth = useSelector((s) => s.auth);
  const isAuthenticated = Boolean(auth?.accessToken);

  const handleCreateSuccess = (newLink) => {
    // Optional: show a toast or push to cache if you want optimistic UX.
    // Leaving empty because Home shouldn't manage link list.
    console.log('New link created:', newLink);
  };

  return (
    <>
      <div className='relative w-full h-[130vh]'>
      <Beams
        beamWidth={3}
        beamHeight={15}
        beamNumber={15}
        lightColor="#7C73AB"
        speed={3}
        noiseIntensity={1.75}
        scale={0.2}
        rotation={30}
      />
      </div>

      <div className="min-h-screen absolute inset-0  text-slate-100 antialiased">
      <NavBar />

      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* HERO + CTA */}
        <section className="grid gap-10 lg:grid-cols-2 items-center">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Shortify<span className="text-indigo-400">.</span>
            </h1>

            <p className="text-slate-300 max-w-lg text-lg">
              Short, secure, and beautiful links — designed for speed and privacy.
              Track clicks in the dashboard, create custom aliases, and enjoy a silky dark UI with glassmorphism.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/auth'}
                className="inline-flex items-center gap-2  bg-violet-700 hover:bg-violet-600 px-4 py-2 rounded-lg shadow-md transform hover:-translate-y-0.5 transition"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Get Started — it’s free'}
              </Link>

              <a
                href="#shorten"
                className="inline-flex items-center gap-2 border border-slate-700 px-4 py-2 rounded-lg text-slate-200 hover:bg-slate-800/30 transition"
              >
                Shorten a URL
              </a>
            </div>

            <div className="flex gap-4 text-sm text-slate-400">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400/80" />
                Secure auth
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400/80" />
                Fast redirects
              </span>
            </div>
          </motion.div>

          {/* GLASS CARD: Shorten Form */}
          <motion.div
            id="shorten"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.04 }}
            className="p-6 rounded-2xl shadow-2xl bg-white/5 backdrop-blur-md border border-white/6"
          >
            <h3 className="text-lg font-semibold mb-3">Shorten a URL — instant</h3>

            <UrlForm
              allowCustom={isAuthenticated}
              onSuccess={handleCreateSuccess}
              submitButtonText="Shorten"
            />

            {!isAuthenticated && (
              <p className="mt-3 text-sm text-slate-400">
                Want custom aliases and analytics?{' '}
                <Link to="/auth" className="text-indigo-400 underline">
                  Sign up / Login
                </Link>
              </p>
            )}
          </motion.div>
        </section>

        {/* SIMPLE FEATURE ROW */}
        <section className="mt-12 grid gap-6 sm:grid-cols-3">
          <motion.div
            whileHover={{ y: -6 }}
            className="p-4 rounded-xl bg-white/3 backdrop-blur border border-white/6"
          >
            <h4 className="font-semibold">Custom aliases</h4>
            <p className="text-sm text-slate-300 mt-2">Create branded slugs if you sign up.</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -6 }}
            className="p-4 rounded-xl bg-white/3 backdrop-blur border border-white/6"
          >
            <h4 className="font-semibold">Analytics</h4>
            <p className="text-sm text-slate-300 mt-2">See click trends in the dashboard (authenticated).</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -6 }}
            className="p-4 rounded-xl bg-white/3 backdrop-blur border border-white/6"
          >
            <h4 className="font-semibold">Privacy-first</h4>
            <p className="text-sm text-slate-300 mt-2">Refresh tokens are stored as HttpOnly cookies.</p>
          </motion.div>
        </section>

        {/* FOOTER */}
        <footer className="mt-20 py-8 text-center text-slate-500">
          <p>
            Built with ❤️ — <span className="text-indigo-400">Shortify</span>. Dark UI · Glassmorphism · Smooth UX.
          </p>
        </footer>
      </main>
      </div>
    </>
    
  );
}

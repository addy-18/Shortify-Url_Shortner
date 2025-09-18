// src/pages/AboutUs.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import NavBar from '../components/NavBar';

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#05060a] to-black text-slate-100 antialiased">
      <NavBar />

      <main className="max-w-6xl mx-auto px-6 py-16 space-y-14">
        {/* HERO */}
        <section className="grid gap-8 lg:grid-cols-2 items-center">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              About <span className="text-violet-400">Shortify</span>
            </h1>

            <p className="text-slate-300 max-w-xl text-lg">
              Shortify is built to make link sharing fast, secure, and delightful. We focus on
              reliability at scale — instant redirects, privacy-first authentication, and rich analytics
              for every link. Whether you need one quick short link or a dashboard full of branded
              aliases, Shortify has you covered.
            </p>

            <div className="flex gap-3">
              <Link to="/" className="px-4 py-2 rounded-lg bg-violet-700 text-white shadow hover:brightness-105">
                Try Shortify
              </Link>

              <a href="/docs" className="px-4 py-2 rounded-lg border border-white/10 text-slate-200">
                Read docs
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="p-6 rounded-2xl bg-white/4 backdrop-blur-md border border-white/6 shadow-lg"
          >
            <h4 className="text-lg font-semibold mb-3">What we believe</h4>
            <ul className="space-y-2 text-slate-300">
              <li>Speed first — redirects must feel instantaneous.</li>
              <li>Privacy by default — refresh tokens are HttpOnly and sensitive data is never exposed to the client.</li>
              <li>Simple, powerful analytics — actionable trends, not noise.</li>
              <li>Built to scale — caching, background processing, and resilient queues.</li>
            </ul>
          </motion.div>
        </section>

        {/* FEATURE CARDS */}
        <section>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Instant Redirects', desc: 'Optimized path for redirecting users with minimal latency.' },
              { title: 'Secure Auth', desc: 'Access + refresh token flow with HttpOnly cookies and server-side checks.' },
              { title: 'Analytics', desc: 'Daily aggregates, referrers, device breakdown, and realtime recent clicks.' },
              { title: 'Custom Aliases', desc: 'Create branded slugs and manage them from your dashboard.' },
            ].map((f) => (
              <motion.article
                key={f.title}
                whileHover={{ y: -6 }}
                className="p-4 rounded-xl bg-white/4 backdrop-blur border border-white/6"
              >
                <h5 className="font-semibold">{f.title}</h5>
                <p className="text-sm text-slate-300 mt-2">{f.desc}</p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* TECHNOLOGY & ARCHITECTURE */}
        <section className="grid gap-8 lg:grid-cols-2 items-start">
          <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <h3 className="text-2xl font-semibold">Technology that scales</h3>
            <p className="text-slate-300 mt-3">
              Shortify uses a modern, resilient architecture:
            </p>

            <ul className="mt-4 space-y-3 text-slate-300">
              <li>• <strong>MongoDB</strong> for reliable link storage and event data.</li>
              <li>• <strong>Redis</strong> for fast counters and caching (reduces DB load).</li>
              <li>• <strong>Background workers & queues</strong> to process click events asynchronously so redirects stay instant.</li>
              <li>• <strong>BullMQ</strong> (or similar) coordinates jobs and retries; workers update analytics and counters safely.</li>
            </ul>

            <p className="mt-3 text-slate-400">
              That combination means short URLs redirect immediately while analytics are processed reliably in the background.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="p-6 rounded-xl bg-white/4 backdrop-blur border border-white/6">
              <h4 className="font-semibold mb-3">Security & privacy</h4>
              <p className="text-slate-300">
                We protect user sessions with an access/refresh token design. Refresh tokens are stored as HTTP-only cookies so client-side scripts cannot read them. Access tokens are short-lived — this minimizes risk if a token is leaked.
              </p>

              <ul className="mt-4 space-y-2 text-slate-300 text-sm">
                <li>• Rate limiting and bot protections to preserve analytics quality.</li>
                <li>• Strict CORS and cookie settings in production (SameSite=None, Secure=true over HTTPS).</li>
                <li>• Minimal telemetry — we log metadata needed for analytics but avoid collecting unnecessary personal data.</li>
              </ul>
            </div>
          </motion.div>
        </section>

        {/* TEAM, ROADMAP, CTA */}
        <section className="grid gap-8 lg:grid-cols-3">
          <motion.div className="p-6 rounded-xl bg-white/4 backdrop-blur border border-white/6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h4 className="font-semibold mb-3">Team</h4>
            <p className="text-slate-300">Small, focused engineering team passionate about building fast, delightful developer tools. We ship frequently and listen to user feedback.</p>

            <div className="mt-4 flex gap-3 items-center">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold">A</div>
              <div>
                <div className="font-medium">Addy (you)</div>
                <div className="text-xs text-slate-400">Founder & Developer</div>
              </div>
            </div>
          </motion.div>

          <motion.div className="p-6 rounded-xl bg-white/4 backdrop-blur border border-white/6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h4 className="font-semibold mb-3">Roadmap</h4>
            <ul className="text-slate-300 space-y-2">
              <li>• Advanced campaign UTM analytics</li>
              <li>• Team accounts & shared projects</li>
              <li>• Custom domains and vanity links</li>
            </ul>
          </motion.div>

          <motion.div className="p-6 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-700/10 border border-white/6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h4 className="font-semibold mb-3">Get started</h4>
            <p className="text-slate-300 mb-4">Create your first short link and see analytics flow in — sign up and get real-time insights in minutes.</p>

            <div className="flex gap-3">
              <Link to="/auth" className="px-4 py-2 rounded-lg bg-violet-700 text-white">Sign up</Link>
              <Link to="/" className="px-4 py-2 rounded-lg border border-white/10 text-slate-200">Create link</Link>
            </div>
          </motion.div>
        </section>

        {/* FOOTER BANNER */}
        <section className="py-8">
          <div className="rounded-xl p-6 bg-white/6 backdrop-blur border border-white/8 text-center">
            <h4 className="text-xl font-semibold">Want Shortify for your team?</h4>
            <p className="text-slate-300 mt-2">Reach out — we’ll set up a demo and help you migrate links and metrics.</p>
            <div className="mt-4">
              <a href="mailto:hello@shortify.example" className="px-4 py-2 rounded-lg bg-violet-700 text-white">Contact us</a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

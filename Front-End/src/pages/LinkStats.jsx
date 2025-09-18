// src/pages/LinkStats.jsx
import React from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import NavBar from '../components/NavBar';
import { getLinkStats } from '../api/shortUrl.api';
import formatRelativeDate from '@/utils/formatRelativeDate';
import copyToClipboard from '@/utils/copyToClipBoard';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend
} from 'recharts';
import { FiCopy, FiExternalLink } from 'react-icons/fi';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#f97316', '#10b981', '#ef4444'];

/** helper: produce last N days in YYYY-MM-DD format (ascending) */
function lastNDates(n, now = new Date()) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push(`${yyyy}-${mm}-${dd}`);
  }
  return days;
}

/** helper: friendly label for X axis */
function formatShortLabel(isoDate) {
  const d = new Date(isoDate);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function LinkStatsPage() {
  const { id } = useParams();
  console.log("first id" , id)
  const URL = import.meta.env.VITE_REACT_APP_API_URL
  const { data : linkData, isLoading, isError, refetch } = useQuery({
    queryKey: ['linkStats', id],
    queryFn: () => getLinkStats(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#07080f] to-black text-slate-100">
        <NavBar />
        <main className="max-w-6xl mx-auto px-6 py-24">
          <div className="animate-pulse p-8 rounded-xl bg-white/4 backdrop-blur border border-white/6">
            <div className="h-6 w-1/3 bg-slate-700 rounded mb-4" />
            <div className="h-64 bg-slate-800 rounded" />
          </div>
        </main>
      </div>
    );
  }

  if (isError || !linkData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#07080f] to-black text-slate-100">
        <NavBar />
        <main className="max-w-6xl mx-auto px-6 py-24">
          <div className="p-6 rounded-xl bg-rose-900/10 border border-rose-600/20 text-rose-300">
            <p>Failed to load analytics. Try refreshing or check your network.</p>
            <button onClick={() => refetch()} className="mt-3 px-3 py-1 rounded bg-indigo-600 text-white">Retry</button>
          </div>
        </main>
      </div>
    );
  }

  // ----- adapt to your backend shape -----
  // backend returned:
  // {
  //   totalClicks,   // document returned by Link.findById(...).select('clicks')
  //   referrers: [{ _id: referrer, count }, ...],
  //   dailyClicks: [{ _id: "YYYY-MM-DD", count }, ...]
  // }

  console.log("DATAAAAAA" , linkData)
  const totalClicks = linkData.data.totalClicks.clicks ?? 0;

  const referrersRaw = Array.isArray(linkData?.data.referrers) ? linkData?.data.referrers : [];
  console.log("Referrers Raw" , referrersRaw)
  const dailyRaw = Array.isArray(linkData?.data?.dailyClicks) ? linkData?.data.dailyClicks : [];

  // build last 7 days array (YYYY-MM-DD ascending)
  const last7 = lastNDates(7);
  // map dailyRaw into a dictionary for quick lookup
  const dailyMap = dailyRaw.reduce((acc, item) => {
    const key = item?._id;
    const count = item?.count ?? 0;
    if (key) acc[key] = count;
    return acc;
  }, {});

  // build timeseries array used by recharts
  const timeseries = last7.map((iso) => ({
    date: formatShortLabel(iso),
    iso, // original iso for tooltips if needed
    clicks: dailyMap[iso] ?? 0,
  }));

  // referrers chart data: convert { _id, count } -> { name, value }
  const referrers = referrersRaw.map((r) => ({
    name: r?._id || 'direct',
    value: r?.count ?? 0,
  }));

  // total derived from totalClicksDoc (fallback to sum of timeseries)
  const derivedTotal = totalClicks || timeseries.reduce((s, t) => s + (t.clicks || 0), 0);

  // short helpers
  const shortUrl = linkData?.data?.shortCode ? `${URL}/${linkData.data.shortCode}` : '';
  const longUrl = linkData?.data?.originalUrl ?? '';

  console.log("bjbjb",referrers, timeseries);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#05060a] to-black text-slate-100 antialiased">
      <NavBar />

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-8">
        <motion.header initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <div className="p-4 rounded-2xl bg-white/4 backdrop-blur-md border border-white/6 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold break-words">{shortUrl || 'Short link'}</h1>
              <p className="text-sm text-slate-300 mt-1 break-words">{longUrl}</p>
              <div className="mt-2 text-xs text-slate-400">
                <span>Total clicks: <strong className="text-slate-100">{derivedTotal}</strong></span>
                {linkData?.data?.link?.createdAt && (
                  <>
                    <span className="mx-2">•</span>
                    <span>Created: {formatRelativeDate(linkData.data.link.createdAt)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => copyToClipboard(shortUrl || '')}
                className="px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800"
                title="Copy short link"
              >
                <FiCopy />
              </button>

              {shortUrl && (
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg bg-indigo-600 text-white"
                  title="Open short link"
                >
                  <FiExternalLink />
                </a>
              )}

              <RouterLink to="/dashboard" className="px-3 py-2 rounded-md border border-white/10 text-sm">Back</RouterLink>
            </div>
          </div>
        </motion.header>

        {/* GRID: charts */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Timeseries */}
          <motion.div className="p-4 rounded-xl bg-white/4 backdrop-blur border border-white/6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="text-sm font-semibold mb-3">Clicks (last 7 days)</h3>
            {timeseries.length === 0 ? (
              <div className="text-slate-400 text-sm">No data available.</div>
            ) : (
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer>
                  <LineChart data={timeseries}>
                    <CartesianGrid stroke="#111827" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: '#9CA3AF' }} />
                    <YAxis tick={{ fill: '#9CA3AF' }} />
                    <Tooltip wrapperStyle={{ background: '#0b1220', borderRadius: 6 }} />
                    <Line type="monotone" dataKey="clicks" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>

          {/* Referrers (bar) */}
          <motion.div className="p-4 rounded-xl bg-white/4 backdrop-blur border border-white/6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="text-sm font-semibold mb-3">Top referrers</h3>
            {referrers.length === 0 ? (
              <div className="text-slate-400 text-sm">No referrer data.</div>
            ) : (
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer>
                  <BarChart data={referrers} layout="vertical" margin={{ left: -20 }}>
                    <XAxis type="number" tick={{ fill: '#9CA3AF' }} />
                    <YAxis type="category" dataKey="name" tick={{ fill: '#9CA3AF' }} width={120} />
                    <Tooltip wrapperStyle={{ background: '#0b1220', borderRadius: 6 }} />
                    <Bar dataKey="value" fill="#06b6d4">
                      {referrers.map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        </section>

        {/* Recent info (if available in future) */}
        <section className="p-4 rounded-xl bg-white/4 backdrop-blur border border-white/6">
          <h3 className="text-sm font-semibold mb-3">Notes</h3>
          <p className="text-sm text-slate-300">
            This analytics view is built from your backend's aggregated results:
            </p>
            <ul className="list-disc ml-5 mt-2 text-slate-400">
              <li><strong>dailyClicks</strong>: aggregated counts per day (last 7 days)</li>
              <li><strong>referrers</strong>: top referrers (returned as <code>{'{ _id, count }'}</code>)</li>
              <li><strong>totalClicks</strong>: the Link document with <code>clicks</code> field</li>
            </ul>
          
        </section>
      </main>
    </div>
  );
}

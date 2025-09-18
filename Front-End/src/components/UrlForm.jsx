// src/components/UrlForm.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import copyToClipboard  from '../utils/copyToClipBoard';
import { useSelector } from 'react-redux';
import { createShortUrl } from '@/api/shortUrl.api';

/**
 * UrlForm (no React Query)
 * - allowCustom, onSuccess, submitButtonText
 */
export default function UrlForm({ allowCustom = false, onSuccess = () => {}, submitButtonText = 'Shorten' }) {
  const [longUrl, setLongUrl] = useState('');
  const [custom, setCustom] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [resultUrl, setResultUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied , setIsCopied] = useState(false);

  const auth = useSelector((s) => s.auth);
  const isAuthenticated = Boolean(auth?.accessToken);

  const validate = () => {
    setErrorMsg('');
    if (!longUrl || !longUrl.trim()) {
      setErrorMsg('Please enter a URL.');
      return false;
    }
    try {
      const maybe = /^(https?:)?\/\//i.test(longUrl) ? longUrl : `http://${longUrl}`;
      // eslint-disable-next-line no-new
      new URL(maybe);
      return true;
    } catch (e) {
      setErrorMsg('Invalid URL format.');
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setErrorMsg('');
    setResultUrl(null);

    if (!validate()) return;

    const payload = { originalUrl: longUrl.trim() };
    if (custom && custom.trim() && allowCustom && isAuthenticated) {
      payload.customAlias = custom.trim();
    }

    try {
      setLoading(true);
      const res = await createShortUrl(payload);
      const data = res?.data;
      const short = data?.shortUrl || (data?.code ? `${window.location.origin}/r/${data.code}` : null);
      if (short) setResultUrl(short);
      onSuccess(data);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to create short link';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3">
        <input
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          placeholder="Paste a long URL (e.g., https://example.com/path)"
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          aria-label="Long URL"
        />

        <div className="flex gap-3 items-center">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Custom alias (optional)"
            className={`flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/6 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400
              ${(!allowCustom || !isAuthenticated) ? 'opacity-60 cursor-not-allowed' : ''}`}
            aria-label="Custom alias"
            disabled={!allowCustom || !isAuthenticated}
            title={!allowCustom || !isAuthenticated ? 'Sign in to create a custom alias' : 'Custom alias'}
          />

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="px-4 py-3 rounded-lg bg-violet-700 text-white text-sm font-medium shadow hover:brightness-105 disabled:opacity-60"
          >
            {loading ? 'Shortening...' : submitButtonText}
          </motion.button>
        </div>
      </div>

      {errorMsg && <div className="text-sm text-rose-400">{errorMsg}</div>}

      
      </form>

      {resultUrl && (
        <div className="mt-2 p-3 rounded-lg bg-white/6 border border-white/8 flex items-center justify-between">
          <div className="truncate text-sm text-slate-100 pr-4">{resultUrl}</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                copyToClipboard(resultUrl)
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
              }}
              className={`w-24 py-1 ${copied ? "bg-green-600" : "bg-slate-800/50"}  rounded text-sm`}
            >
              {copied ? 'Copied !!!' : 'Copy'}
            </button>
            <a href={resultUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1 bg-violet-700 text-white rounded text-sm">
              Open
            </a>
          </div>
        </div>
      )}
    </>
    
  );
}

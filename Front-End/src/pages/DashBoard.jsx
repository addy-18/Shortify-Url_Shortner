// src/pages/Dashboard.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCurrentUser } from '../api/user.api';
import { getUserLinks } from '../api/shortUrl.api';
import axiosInstance from '../utils/axiosInstance';
import NavBar from '../components/NavBar';
import copyToClipboard from '@/utils/copyToClipBoard';
import formatRelativeDate from '@/utils/formatRelativeDate';
import { FiCopy, FiTrash2, FiExternalLink } from 'react-icons/fi';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  console.log("api" , import.meta.env.VITE_REACT_APP_API_URL)

  // 1) fetch current user (v5 object syntax)
  const {
    data: userData,
    isLoading: userLoading,
    isError: userError,
  } = useQuery({
    queryKey: ['me'],
    queryFn: getCurrentUser,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  // 2) fetch user's links (v5 object syntax)
  const {
    data: userLinks,
    isLoading: linksLoading,
    isError: linksError
  } = useQuery({
    queryKey: ['links'],
    queryFn: getUserLinks,
    staleTime: 1000 * 60,
    refetchInterval: 1000 * 60, // refetch every 1 min
    retry: 1,
  });

  // 3) delete mutation (optimistic update) - v5 object signature
  const deleteMutation = useMutation({
    mutationFn: async (linkId) => {
      const res = await axiosInstance.delete(`/links/${linkId}`);
      return res.data;
    },
    onMutate: async (linkId) => {
      await queryClient.cancelQueries({ queryKey: ['links'] });
      const previous = queryClient.getQueryData({ queryKey: ['links'] });
      queryClient.setQueryData({ queryKey: ['links'] }, (old = []) => old.filter((l) => l._id !== linkId));
      return { previous };
    },
    onError: (err, linkId, context) => {
      if (context?.previous) {
        queryClient.setQueryData({ queryKey: ['links'] }, context.previous);
      }
      console.error('Delete failed', err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] });
    },
  });

  const handleDelete = (id) => {
    if (!window.confirm('Delete this link? This action cannot be undone.')) return;
    deleteMutation.mutate(id);
  };

  if (userLoading || linksLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#07080f] to-black text-slate-100">
        <NavBar />
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="rounded-xl p-8 bg-white/4 backdrop-blur border border-white/6 animate-pulse">
            <div className="h-6 bg-slate-700 rounded w-1/3 mb-4" />
            <div className="h-40 bg-slate-800 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (userError) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#07080f] to-black text-slate-100">
        <NavBar />
        <main className="max-w-6xl mx-auto px-6 py-24">
          <div className="p-6 rounded-xl bg-rose-900/10 border border-rose-600/20 text-rose-300">
            <p>Could not load user info. Try reloading or signing in again.</p>
          </div>
        </main>
      </div>
    );
  }

  console.log("userData" , userData.data)
  console.log("userLinks" , userLinks)
  const user = userData?.data ;
  const links = userLinks.data ;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#05060a] to-black text-slate-100 antialiased">
      <NavBar />

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Header / user card */}
        <section className="mb-8 grid md:grid-cols-3 gap-6 items-center">
          <motion.div
            className="md:col-span-2 p-6 rounded-2xl bg-white/4 backdrop-blur-md border border-white/6 shadow"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl">
                {user?.username ? user.username.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase() : 'U'}
              </div>

              <div>
                <h2 className="text-2xl font-semibold">{user?.username ?? user?.email ?? 'User'}</h2>
                <p className="text-sm text-slate-300">{user?.email ?? ''}</p>
              </div>

              <div className="ml-auto text-sm text-slate-400">
                <div>Links: <span className="text-slate-100 font-medium">{links?.length ?? 0}</span></div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="p-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/6"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="text-sm text-slate-300">Account</h4>
            <div className="mt-3">
              <button
                onClick={() => navigate('/dashboard/settings')}
                className="w-full px-3 py-2 rounded-md bg-slate-800/60 text-sm"
              >
                Settings
              </button>
            </div>
          </motion.div>
        </section>

        {/* Links list */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Your Links</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={async() => await queryClient.invalidateQueries({ queryKey: ['links'] })}
                className="px-3 py-1 rounded-md border border-white/6 text-sm hover:scale-110 transition-all duration-150"
              >
                Refresh
              </button>
              <Link to="/" className="px-3 py-1 rounded-md bg-indigo-600/90 text-white text-sm">Create new</Link>
            </div>
          </div>

          {linksError && (
            <div className="p-4 rounded-lg bg-rose-900/10 border border-rose-600/20 text-rose-300">
              Failed to load links.
            </div>
          )}

          {!links || links.length === 0 ? (
            <div className="p-6 rounded-xl bg-white/3 backdrop-blur border border-white/6 text-slate-300">
              You have no links yet — create one from the home page.
            </div>
          ) : (
            <div className="grid gap-4">
              {links && links.length > 0 && links.map((link,idx) => (
                <motion.article
                  key={link._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  className="p-4 rounded-xl bg-white/4 backdrop-blur border border-white/6 flex items-start gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <a
                        href={link.shortUrl ? import.meta.env.VITE_REACT_APP_API_URL + '/' + link.shortUrl : `${window.location.origin}/r/${link.code}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-300 font-medium truncate"
                      >
                        {link.shortUrl ? import.meta.env.VITE_REACT_APP_API_URL + '/' + link.shortUrl : `${window.location.origin}/r/${link.code}`}
                      </a>

                      <span className="text-xs text-slate-400 ml-2">{link.clicks ?? 0} clicks</span>
                    </div>

                    <p className="text-sm text-slate-300 mt-2 truncate">{link.originalUrl}</p>

                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                      <span>Created: {formatRelativeDate(link.createdAt)}</span>
                      <span>•</span>
                      <span>Last 24h: {link.last24h ?? 0}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">  
                      <button 
                        onClick={(e) => {
                          copyToClipboard(link.shortUrl && import.meta.env.VITE_REACT_APP_API_URL + '/' + link.shortUrl);
                          
                        }}
                        className={`p-2 rounded-md bg-slate-800/50 hover:bg-slate-800 text-white`}
                        title="Copy"
                      >
                        <FiCopy />
                      </button>

                      <a
                        href={link.shortUrl && import.meta.env.VITE_REACT_APP_API_URL + '/' + link.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-md bg-indigo-600 text-white hover:brightness-95"
                        title="Open"
                      >
                        <FiExternalLink />
                      </a>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/links/${link._id}/analytics`)}
                        className="px-3 py-1 rounded-md border border-white/10 text-sm"
                      >
                        Analytics
                      </button>

                      <button
                        onClick={() => handleDelete(link._id)}
                        className="p-2 rounded-md bg-rose-700/70 hover:bg-rose-700 text-white"
                        title="Delete link"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

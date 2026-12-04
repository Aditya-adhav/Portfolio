'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, MapPin, Copy, Check, Send } from 'lucide-react';
import { personalInfo } from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: ContactModalProps) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [copied, setCopied] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);
  const { playClick, playSpell } = useSoundContext();

  const handleCopy = (value: string, key: string) => {
    playClick();
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSpell();
    const subject = encodeURIComponent(`Party Invite from ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.open(`mailto:${personalInfo.email}?subject=${subject}&body=${body}`);
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            initial={{ scale: 0.95, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl cyber-glass rounded-2xl overflow-hidden"
          >
            <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400" />

            <div className="px-5 py-4 border-b border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono tracking-[0.14em] text-cyan-300 uppercase">
                  COMMS RELAY // PARTY INVITE
                </div>
                <h2 id="contact-modal-title" className="font-display text-lg sm:text-xl font-bold text-white">
                  Connect with {personalInfo.name}
                </h2>
              </div>
              <button
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="p-2 rounded-lg bg-slate-900/75 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close Contact Relay"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid md:grid-cols-2 gap-5 max-h-[80vh] overflow-y-auto cyber-scroll">
              {/* Coordinates */}
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono text-slate-100 truncate">
                      {personalInfo.email}
                    </span>
                  </a>
                  <button
                    onClick={() => handleCopy(personalInfo.email, 'email')}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                    title="Copy Email"
                  >
                    {copied === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${personalInfo.phone}`}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-mono text-slate-100">
                      {personalInfo.phone}
                    </span>
                  </a>
                  <button
                    onClick={() => handleCopy(personalInfo.phone, 'phone')}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                    title="Copy Phone"
                  >
                    {copied === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs sm:text-sm font-mono text-slate-200">
                    {personalInfo.location}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href={personalInfo.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClick()}
                    className="py-2.5 px-3 rounded-xl bg-slate-900/80 border border-cyan-400/25 hover:border-cyan-300/60 text-center text-xs font-display font-semibold text-cyan-200 transition-all"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={personalInfo.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClick()}
                    className="py-2.5 px-3 rounded-xl bg-slate-900/80 border border-indigo-400/25 hover:border-indigo-300/60 text-center text-xs font-display font-semibold text-indigo-200 transition-all"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>

              {/* Transmission Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/85 border border-slate-700 focus:border-cyan-400 text-sm text-white placeholder:text-slate-400 outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/85 border border-slate-700 focus:border-cyan-400 text-sm text-white placeholder:text-slate-400 outline-none"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Quest details, opportunity, or message..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/85 border border-slate-700 focus:border-cyan-400 text-sm text-white placeholder:text-slate-400 outline-none resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-110 text-slate-950 font-display text-sm font-bold tracking-wide flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Transmission
                </button>
                {sentNotice && (
                  <p className="text-[11px] font-mono text-emerald-300 text-center">
                    Mail client launched — relay ready!
                  </p>
                )}
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

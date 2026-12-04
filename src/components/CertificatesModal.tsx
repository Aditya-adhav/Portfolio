'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Award,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Calendar,
  ZoomIn,
  FileDown,
} from 'lucide-react';
import { certificates, type CertificateItem } from '@/data/portfolio';
import { useSoundContext } from './SoundToggle';

interface CertificatesModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CertificatesModal({ open, onClose }: CertificatesModalProps) {
  return (
    <AnimatePresence>
      {open && <CertificatesModalBody onClose={onClose} />}
    </AnimatePresence>
  );
}

function CertificatesModalBody({ onClose }: { onClose: () => void }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zoomedCert, setZoomedCert] = useState<CertificateItem | null>(null);
  const { playClick } = useSoundContext();

  const handleCopy = (value: string, key: string) => {
    playClick();
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/88 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificates-modal-title"
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 12, opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl cyber-glass rounded-2xl overflow-hidden flex flex-col max-h-[88dvh]"
      >
        <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400" />

        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-700/60 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono tracking-[0.12em] sm:tracking-[0.14em] text-cyan-300 uppercase">
              <Award className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate">CREDENTIAL VAULT {'//'} CERTIFICATIONS</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <h2
                id="certificates-modal-title"
                className="font-display text-base sm:text-xl font-bold text-white"
              >
                Certificates &amp; Credentials
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-mono text-emerald-200 whitespace-nowrap shrink-0">
                {certificates.length} Verified
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-2 rounded-lg bg-slate-900/75 border border-slate-700 hover:border-cyan-400/50 text-slate-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Close Certificates Showcase"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificates Showcase List */}
        <div className="p-3.5 sm:p-5 overflow-y-auto cyber-scroll space-y-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl bg-slate-900/80 border border-cyan-400/25 overflow-hidden grid grid-cols-1 md:grid-cols-12"
            >
              {/* Certificate Image Preview */}
              <div className="md:col-span-6 p-3 sm:p-4 bg-slate-950/70 border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setZoomedCert(cert);
                  }}
                  className="group relative block w-full rounded-xl overflow-hidden border border-cyan-400/30 hover:border-cyan-300/75 bg-slate-950 transition-all cursor-zoom-in"
                  aria-label={`Inspect ${cert.title} full screen`}
                >
                  <Image
                    src={cert.imageUrl}
                    alt={`${cert.title} certificate issued by ${cert.issuer} to ${cert.recipient}`}
                    width={977}
                    height={547}
                    unoptimized
                    className="block w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/85 border border-cyan-400/40 text-[11px] font-mono text-cyan-200 group-hover:text-white group-hover:border-cyan-300 transition-colors">
                    <ZoomIn className="w-3 h-3" />
                    Inspect
                  </span>
                </button>
              </div>

              {/* Certificate Details */}
              <div className="md:col-span-6 p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4">
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-mono font-semibold text-cyan-200">
                      {cert.issuer}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-mono text-emerald-200 whitespace-nowrap">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                      {cert.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-base sm:text-xl font-bold text-white leading-snug">
                      {cert.title}
                    </h3>
                    <p className="text-xs font-mono text-slate-300 mt-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      Earned on {cert.earnedOn}
                    </p>
                  </div>

                  {/* Credential Metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Credential ID
                        </div>
                        <div className="text-xs font-mono text-cyan-100 truncate">
                          {cert.credentialId}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(cert.credentialId, `${cert.id}-cred`)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                        title="Copy Credential ID"
                        aria-label="Copy Credential ID"
                      >
                        {copiedKey === `${cert.id}-cred` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Cert Number
                        </div>
                        <div className="text-xs font-mono text-cyan-100 truncate">
                          {cert.certificationNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(cert.certificationNumber, `${cert.id}-num`)
                        }
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                        title="Copy Certification Number"
                        aria-label="Copy Certification Number"
                      >
                        {copiedKey === `${cert.id}-num` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Topic Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {cert.topics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-slate-950/80 border border-slate-700/80 text-[11px] font-mono text-slate-200"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Verification & Download Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClick()}
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-xs sm:text-sm font-bold tracking-wide shadow-[0_0_16px_rgba(34,211,238,0.3)] transition-all"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={cert.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClick()}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400/50 text-xs sm:text-sm font-display font-semibold text-slate-100 transition-all"
                  >
                    <FileDown className="w-3.5 h-3.5 text-cyan-300" />
                    <span>View PDF</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Fullscreen Lightbox for Certificate Image */}
      <AnimatePresence>
        {zoomedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
            onClick={(e) => {
              e.stopPropagation();
              setZoomedCert(null);
            }}
          >
            <div
              className="relative w-full max-w-5xl rounded-2xl overflow-hidden border border-cyan-400/40 bg-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.25)]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={zoomedCert.imageUrl}
                alt={`${zoomedCert.title} full certificate preview`}
                width={977}
                height={547}
                unoptimized
                className="block w-full h-auto max-h-[85dvh] object-contain"
              />
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setZoomedCert(null);
                }}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/85 border border-slate-700 hover:border-cyan-400/60 text-slate-200 hover:text-white cursor-pointer"
                aria-label="Close certificate preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

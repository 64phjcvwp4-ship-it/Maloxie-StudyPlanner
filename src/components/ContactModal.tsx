import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Mail, Send, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { BubbleButton, BubbleIconButton } from './BubbleButton';

const SUPPORT_EMAIL = 'maloxieforge@gmail.com';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const { t } = useLanguage();
  const [topicIndex, setTopicIndex] = useState(0);
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const activeTopic = t.contactModal.topics[topicIndex] || t.contactModal.topics[0];
  const subject = `[Maloxie Support] ${activeTopic}`;
  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    message.trim() || t.contactModal.defaultBody,
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1F1215]/55 backdrop-blur-sm overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain my-auto rounded-2xl bg-[#FBF6E8] border border-[#CBB894] p-5 shadow-2xl text-[#1F1215] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#7F011F] text-[#F5EBD0] flex items-center justify-center shrink-0">
              <Mail className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 id="contact-modal-title" className="font-display text-base font-bold text-[#7F011F]">
                {t.contactModal.title}
              </h2>
              <p className="text-xs text-[#1F1215]/70">
                {t.contactModal.subtitle}
              </p>
            </div>
          </div>
          <BubbleIconButton
            tone="glass"
            size="sm"
            onClick={onClose}
            aria-label={t.contactModal.closeAria}
          >
            <X className="h-4 w-4" />
          </BubbleIconButton>
        </div>

        <div className="rounded-xl border border-[#E2D3B1] bg-white/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#1F1215]/60">
              {t.contactModal.supportEmailLabel}
            </div>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-xs sm:text-sm font-mono font-semibold text-[#7F011F] hover:underline truncate block"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
          <BubbleButton
            tone="sand"
            size="xs"
            onClick={() => void handleCopyEmail()}
            className="text-xs font-semibold shrink-0"
            aria-label={t.contactModal.copy}
          >
            {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#2D5F4E]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedEmail ? t.contactModal.copied : t.contactModal.copy}</span>
          </BubbleButton>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1F1215]/80">{t.contactModal.topicPrompt}</div>
          <div className="flex flex-wrap gap-1.5">
            {t.contactModal.topics.map((item, idx) => {
              const selected = topicIndex === idx;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopicIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-[#7F011F] text-[#F5EBD0] border-[#7F011F]'
                      : 'bg-white/70 text-[#1F1215]/80 border-[#DFCFAF] hover:border-[#7F011F]/40'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-issue-message" className="block text-xs font-semibold text-[#1F1215]/80">
            {t.contactModal.describeLabel}
          </label>
          <textarea
            id="contact-issue-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.contactModal.placeholder}
            className="w-full rounded-xl border border-[#CBB894] bg-white/85 px-3 py-2 text-xs text-[#1F1215] placeholder:text-[#1F1215]/45 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/30 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7F011F] hover:bg-[#640118] text-[#F5EBD0] px-4 py-2.5 text-xs font-semibold shadow-sm transition-colors text-center"
          >
            <Send className="h-3.5 w-3.5 shrink-0" />
            <span>{t.contactModal.openEmailApp}</span>
          </a>
          <BubbleButton
            tone="glass"
            size="sm"
            onClick={onClose}
            className="w-full text-xs font-semibold justify-center"
          >
            {t.contactModal.close}
          </BubbleButton>
        </div>
      </div>
    </div>,
    document.body,
  );
}

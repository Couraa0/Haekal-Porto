import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCheck,
  Loader2,
  Mail,
  MailOpen,
  MessageCircle,
  Reply,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MessageItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { AdminOutletContext } from '../../components/admin/AdminLayout';

export const AdminMessagesPage: React.FC = () => {
  const { showToast } = useToast();
  const outletCtx = useOutletContext<AdminOutletContext | undefined>();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMessages((data ?? []) as MessageItem[]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat pesan.';
      showToast('error', 'Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  );

  const visibleMessages = useMemo(() => {
    if (filter === 'unread') return messages.filter((m) => !m.is_read);
    return messages;
  }, [messages, filter]);

  const handleToggleRead = async (msg: MessageItem) => {
    const nextState = !msg.is_read;
    const { error } = await supabase
      .from('messages')
      .update({ is_read: nextState })
      .eq('id', msg.id);
    if (error) {
      showToast('error', 'Gagal memperbarui status', error.message);
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: nextState } : m))
    );
    await outletCtx?.refreshUnreadCount();
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('is_read', false);
    if (error) {
      showToast('error', 'Gagal memperbarui', error.message);
      return;
    }
    showToast('success', 'Semua pesan ditandai sudah dibaca');
    await loadMessages();
    await outletCtx?.refreshUnreadCount();
  };

  const handleDelete = async (msg: MessageItem) => {
    if (!window.confirm(`Hapus pesan dari "${msg.sender_name}"?`)) return;
    const { error } = await supabase.from('messages').delete().eq('id', msg.id);
    if (error) {
      showToast('error', 'Gagal menghapus pesan', error.message);
      return;
    }
    showToast('success', 'Pesan dihapus');
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    await outletCtx?.refreshUnreadCount();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Kotak Masuk Pesan Pengunjung
          </h2>
          <p className="text-xs text-slate-500">
            {messages.length} total pesan • {unreadCount} pesan belum dibaca
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              Semua ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === 'unread'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              Belum Dibaca ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-[#ECFDF5]"
            >
              <CheckCheck className="h-4 w-4" />
              <span>Tandai Semua Dibaca</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages List */}
      {visibleMessages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
          {filter === 'unread'
            ? 'Tidak ada pesan yang belum dibaca.'
            : 'Belum ada pesan masuk dari halaman Landing Page.'}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => {
            const mailtoHref = `mailto:${encodeURIComponent(
              msg.sender_email
            )}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}&body=${encodeURIComponent(
              `Halo ${msg.sender_name},\n\nTerima kasih telah menghubungi melalui website portofolio saya.\n\n`
            )}`;

            const waReplyText = encodeURIComponent(
              `Halo ${msg.sender_name}, terima kasih telah mengirim pesan "${msg.subject}" melalui website portofolio Finance & Accounting saya.`
            );

            return (
              <div
                key={msg.id}
                className={`rounded-2xl border p-5 sm:p-6 shadow-card transition-all ${
                  msg.is_read
                    ? 'border-slate-200 bg-white'
                    : 'border-emerald-300 bg-[#F4FAF7]/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {!msg.is_read && (
                        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          Baru
                        </span>
                      )}
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {msg.subject}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Dari: <strong className="text-slate-900">{msg.sender_name}</strong> •{' '}
                      <a
                        href={`mailto:${msg.sender_email}`}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        {msg.sender_email}
                      </a>
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-slate-400 tabular-nums">
                    {new Date(msg.created_at).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-white p-4 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                  {msg.message}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={mailtoHref}
                      onClick={() => {
                        if (!msg.is_read) handleToggleRead(msg);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                    >
                      <Reply className="h-3.5 w-3.5" />
                      <span>Balas ke Email</span>
                    </a>

                    <a
                      href={`https://wa.me/?text=${waReplyText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Balas via WhatsApp</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(msg)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                    >
                      {msg.is_read ? (
                        <>
                          <Mail className="h-3.5 w-3.5" />
                          <span>Tandai Belum Dibaca</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Tandai Sudah Dibaca</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(msg)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

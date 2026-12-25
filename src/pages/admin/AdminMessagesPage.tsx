import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Check,
  CheckCheck,
  Copy,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  MessageCircle,
  Phone,
  Reply,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MessageItem } from '../../types/database';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { AdminOutletContext } from '../../components/admin/AdminLayout';
import { AdminModal, AdminSearchInput } from '../../components/admin/AdminUI';

export const AdminMessagesPage: React.FC = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const outletCtx = useOutletContext<AdminOutletContext | undefined>();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMsg, setActiveMsg] = useState<MessageItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && m.is_read) return false;
      if (!q) return true;
      return (
        m.sender_name.toLowerCase().includes(q) ||
        m.sender_email.toLowerCase().includes(q) ||
        (m.sender_phone ?? '').toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, searchQuery]);

  const markReadState = async (msg: MessageItem, nextState: boolean) => {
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
    setActiveMsg((prev) =>
      prev && prev.id === msg.id ? { ...prev, is_read: nextState } : prev
    );
    await outletCtx?.refreshUnreadCount();
  };

  const handleOpenMessage = async (msg: MessageItem) => {
    setActiveMsg(msg);
    if (!msg.is_read) {
      await markReadState(msg, true);
    }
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
    const ok = await confirm({
      title: 'Hapus Pesan?',
      description: `Pesan dari "${msg.sender_name}" (${msg.subject}) akan dihapus permanen dari kotak masuk.`,
      confirmText: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!ok) return;
    const { error } = await supabase.from('messages').delete().eq('id', msg.id);
    if (error) {
      showToast('error', 'Gagal menghapus pesan', error.message);
      return;
    }
    if (activeMsg?.id === msg.id) setActiveMsg(null);
    showToast('success', 'Pesan dihapus');
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    await outletCtx?.refreshUnreadCount();
  };

  const handleCopyEmail = async (msg: MessageItem) => {
    try {
      await navigator.clipboard.writeText(msg.sender_email);
      setCopiedId(msg.id);
      showToast('success', 'Email Pengirim Disalin', msg.sender_email);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('error', 'Gagal menyalin email');
    }
  };

  const buildMailto = (msg: MessageItem) =>
    `mailto:${encodeURIComponent(msg.sender_email)}?subject=${encodeURIComponent(
      `Re: ${msg.subject}`
    )}&body=${encodeURIComponent(
      `Halo ${msg.sender_name},\n\nTerima kasih telah menghubungi melalui website portofolio saya.\n\n`
    )}`;

  const normalizeWaPhone = (raw?: string | null): string => {
    const digits = (raw ?? '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) return `62${digits.slice(1)}`;
    if (digits.startsWith('62')) return digits;
    if (digits.startsWith('8')) return `62${digits}`;
    return digits;
  };

  const buildWaReply = (msg: MessageItem): string => {
    const waNumber = normalizeWaPhone(msg.sender_phone);
    if (!waNumber) return '';
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(
      `Halo ${msg.sender_name}, terima kasih telah mengirim pesan "${msg.subject}" melalui website portofolio Finance & Accounting saya.`
    )}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6 pb-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        {/* Header, Filter Tabs & Search */}
        <div className="border-b border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Tabel Kotak Masuk Pesan ({messages.length})
              </h2>
              <p className="text-xs text-slate-500">
                {messages.length} total pesan • {unreadCount} pesan belum dibaca
              </p>
            </div>

            <div className="flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center gap-2">
              <div className="grid grid-cols-2 xs:inline-flex rounded-xl border border-emerald-200 bg-[#F4FAF7] p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors text-center ${
                    filter === 'all'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  Semua ({messages.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('unread')}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors text-center ${
                    filter === 'unread'
                      ? 'bg-emerald-600 text-white shadow-xs'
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
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-[#ECFDF5]"
                >
                  <CheckCheck className="h-4 w-4 shrink-0" />
                  <span>Tandai Semua Dibaca</span>
                </button>
              )}
            </div>
          </div>

          <AdminSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari pengirim, email, subjek, atau isi pesan..."
          />
        </div>

        {/* Empty State */}
        {visibleMessages.length === 0 ? (
          <div className="py-16 px-4 text-center text-sm text-slate-500">
            {searchQuery
              ? 'Tidak ada pesan yang cocok dengan kata kunci pencarian.'
              : filter === 'unread'
                ? 'Tidak ada pesan yang belum dibaca.'
                : 'Belum ada pesan masuk dari halaman Landing Page.'}
          </div>
        ) : (
          <>
            {/* Desktop Inbox Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F4FAF7]/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-6 pr-3">Status</th>
                    <th className="px-3 py-3">Pengirim &amp; Email</th>
                    <th className="px-3 py-3">Subjek &amp; Cuplikan</th>
                    <th className="px-3 py-3">Waktu</th>
                    <th className="py-3 pl-3 pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleMessages.map((msg) => (
                    <tr
                      key={msg.id}
                      onClick={() => handleOpenMessage(msg)}
                      className={`cursor-pointer hover:bg-[#F4FAF7]/70 transition-colors ${
                        !msg.is_read ? 'bg-[#ECFDF5]/40' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                        {msg.is_read ? (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            Dibaca
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Baru
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 max-w-[220px]">
                        <p className="truncate font-extrabold text-slate-900">{msg.sender_name}</p>
                        <p className="truncate text-xs text-emerald-700">{msg.sender_email}</p>
                        {msg.sender_phone?.trim() && (
                          <p className="truncate font-mono text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Phone className="h-3 w-3 shrink-0 text-emerald-600" />
                            <span>{msg.sender_phone}</span>
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3.5 max-w-[300px]">
                        <p className="truncate font-bold text-slate-900">{msg.subject}</p>
                        <p className="truncate text-xs text-slate-500">{msg.message}</p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                        {new Date(msg.created_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td
                        className="py-3.5 pl-3 pr-6 whitespace-nowrap text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenMessage(msg)}
                            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Baca</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => markReadState(msg, !msg.is_read)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-emerald-200 hover:text-emerald-700"
                            title={msg.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                          >
                            {msg.is_read ? (
                              <Mail className="h-4 w-4" />
                            ) : (
                              <MailOpen className="h-4 w-4 text-emerald-600" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(msg)}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Hapus pesan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Inbox Card List View */}
            <div className="md:hidden divide-y divide-slate-100">
              {visibleMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 space-y-3 ${!msg.is_read ? 'bg-[#ECFDF5]/35' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.is_read ? (
                        <span className="shrink-0 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                          Baru
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-500">
                          Dibaca
                        </span>
                      )}
                      <p className="truncate text-xs font-bold text-slate-700">
                        {msg.sender_name}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                      {new Date(msg.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenMessage(msg)}
                    className="block w-full text-left space-y-1"
                  >
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">
                      {msg.subject}
                    </h3>
                    <p className="text-[11.5px] font-medium text-emerald-700 truncate">
                      {msg.sender_email}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {msg.message}
                    </p>
                  </button>

                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleOpenMessage(msg)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 text-xs font-bold text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Baca</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => markReadState(msg, !msg.is_read)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700"
                    >
                      {msg.is_read ? (
                        <>
                          <Mail className="h-3.5 w-3.5" />
                          <span>Unread</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Dibaca</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(msg)}
                      className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-2.5 text-xs font-bold text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ====================================================================
          MESSAGE DETAIL & QUICK REPLY MODAL
      ==================================================================== */}
      <AdminModal
        open={Boolean(activeMsg)}
        onClose={() => setActiveMsg(null)}
        title="Detail Pesan Pengunjung"
        subtitle={
          activeMsg
            ? new Date(activeMsg.created_at).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : undefined
        }
        maxWidth="lg"
        footer={
          activeMsg && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                <a
                  href={buildMailto(activeMsg)}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Reply className="h-4 w-4" />
                  <span>Balas via Email</span>
                </a>
                {normalizeWaPhone(activeMsg.sender_phone) ? (
                  <a
                    href={buildWaReply(activeMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-4 py-2 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Balas via WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="Nomor telepon tidak diisi pengirim"
                    className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs sm:text-sm font-bold text-slate-400 cursor-not-allowed"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WA Tidak Tersedia</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => markReadState(activeMsg, !activeMsg.is_read)}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                >
                  {activeMsg.is_read ? (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Tandai Belum Dibaca</span>
                    </>
                  ) : (
                    <>
                      <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Tandai Dibaca</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(activeMsg)}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Pesan</span>
                </button>
              </div>
            </div>
          )
        }
      >
        {activeMsg && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-3.5 sm:p-4 space-y-2">
              <h4 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {activeMsg.subject}
              </h4>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-100/80">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {activeMsg.sender_name}
                  </p>
                  <p className="text-xs text-emerald-700 break-all">{activeMsg.sender_email}</p>
                  <p className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                    <Phone className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span>
                      {activeMsg.sender_phone?.trim()
                        ? activeMsg.sender_phone
                        : 'No. telepon tidak diisi'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyEmail(activeMsg)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-800"
                >
                  {copiedId === activeMsg.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 whitespace-pre-line text-sm text-slate-700 leading-relaxed break-words">
              {activeMsg.message}
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
};

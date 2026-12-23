'use client';

import { useEffect, useState } from 'react';
import AdminHeader from '@/components/admin/AdminHeader';
import { useAdminContext } from '../template';
import { fetchMessages, apiMarkMessageRead, apiMarkMessageResponded } from '@/lib/admin-api';
import type { ContactMessage } from '@/types/admin';
import { isAutomated } from '@/lib/contact-filter';

export default function MessagesPage() {
  const { toggleSidebar } = useAdminContext();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'responded'>('all');

  const [checked, setChecked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => { fetchMessages().then(setMessages).catch(() => setNotice('Mesajlar yüklenemedi. Oturumunuzu kontrol edip sayfayı yenileyin.')); }, []);
  const refresh = async () => {
    try {
      const m = await fetchMessages();
      setMessages(m);
      setSelected(prev => m.find(x => x.id === prev?.id) || null);
    } catch { setNotice('Liste yenilenemedi. Sayfayı yenileyin.'); }
  };

  const filtered = messages
    .filter((m) => {
      if (filter === 'all') return true;
      if (filter === 'unread') return !m.read;
      if (filter === 'read') return m.read;
      if (filter === 'responded') return m.responded;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const unreadCount = messages.filter((m) => !m.read).length;
  const respondedCount = messages.filter((m) => m.responded).length;

  const selectMessage = async (msg: ContactMessage) => {
    if (busy) return;
    setSelected(msg);
    if (!msg.read) {
      setBusy(true);
      try { await apiMarkMessageRead(msg.id); await refresh(); }
      catch { setNotice('Okundu bilgisi kaydedilemedi. Oturumunuzu kontrol edin.'); }
      finally { setBusy(false); }
    }
  };

  const handleResponded = async (id: string) => {
    if (busy) return;
    setBusy(true);
    try { await apiMarkMessageResponded(id); await refresh(); }
    catch { setNotice('Yanıt durumu kaydedilemedi.'); }
    finally { setBusy(false); }
  };

  const visibleIds = filtered.filter(m => checked.includes(m.id)).map(m => m.id);
  const suspicious = filtered.filter(m => isAutomated(m.name || '', m.message || '', '')).map(m => m.id);
  const handleDelete = async (ids: string[]) => {
    if (busy || !ids.length) return;
    const names = messages.filter(m => ids.includes(m.id)).map(m => m.name).slice(0,5);
    if (!confirm(names.join(', ') + (ids.length > 5 ? '…' : '') +
        '\n\n' + ids.length + ' mesaj panelden kalıcı olarak silinecek. Geri alınamaz. Devam edilsin mi?')) return;
    setBusy(true);
    setNotice('Siliniyor…');
    try {
      const response = await fetch('/api/messages', {
        method: 'DELETE', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ids}),
      });
      if (response.status === 401 || response.status === 403) {
        setNotice('Oturumunuz sona ermiş olabilir. Panele tekrar giriş yapın.');
        return;
      }
      if (response.status === 409) {
        setNotice('Liste değişti. Seçiminizi kontrol edip tekrar deneyin.');
        await refresh();
        return;
      }
      if (!response.ok) {
        const failure = await response.json();
        setNotice('Silme doğrulanamadı. Hata kodu ' + (failure.code || response.status));
        return;
      }
      const remaining: ContactMessage[] = await response.json();
      if (!Array.isArray(remaining) || remaining.some(m => ids.includes(m.id))) throw new Error();
      setMessages(remaining);
      setSelected(prev => remaining.find(m => m.id === prev?.id) || null);
      setChecked([]);
      setNotice(ids.length + ' mesaj silindi.');
    } catch { setNotice('Silme doğrulanamadı. Tekrar denemeden önce sayfayı yenileyin.'); }
    finally { setBusy(false); }
  };

  return (
    <>
      <AdminHeader
        title="İletişim Mesajları"
        subtitle={`${unreadCount} okunmamış · ${respondedCount} yanıtlandı`}
        onMenuToggle={toggleSidebar}
      />

      <div className="p-4 sm:p-6">
        {/* Filter bar */}
        <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden mb-4 w-fit">
          {(['all', 'unread', 'read', 'responded'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setChecked([]); setSelected(null); }}
              className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                filter === f ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f === 'all' ? 'Tümü' : f === 'unread' ? 'Okunmamış' : f === 'read' ? 'Okunmuş' : 'Yanıtlandı'}{f === 'unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" disabled={busy || !filtered.length || filtered.length > 100}
              checked={!!filtered.length && visibleIds.length === filtered.length}
              onChange={e => setChecked(e.target.checked ? filtered.map(m => m.id) : [])} />
            Tümünü seç ({filtered.length})
          </label>
          <button disabled={busy || !suspicious.length} className="text-blue-700 disabled:opacity-40"
            onClick={() => { setChecked(suspicious.slice(0,100)); setSelected(null); setNotice('Silmeden önce işaretli mesajları kontrol edin.'); }}>
            Olası spamları seç ({Math.min(suspicious.length,100)})
          </button>
          <button disabled={busy || !visibleIds.length}
            onClick={() => handleDelete(visibleIds)}
            className="rounded-lg bg-red-700 px-4 py-2 text-white disabled:opacity-40">
            Seçilenleri sil ({visibleIds.length})
          </button>
          <span role="status">{notice || (busy ? 'Kaydediliyor…' : '')}</span>
        </div>
        <div className="flex gap-6">
          {/* List */}
          <div className={`${selected ? 'hidden lg:block lg:w-96' : 'w-full'} shrink-0`}>
            <div className="rounded-xl bg-white border border-gray-200 divide-y divide-gray-50 overflow-hidden">
              {filtered.map((msg) => (
                <div key={msg.id} className="flex items-start">
                <input type="checkbox" aria-label={msg.name + ' mesajını seç'} className="ml-3 mt-5 h-4 w-4 shrink-0"
                  checked={checked.includes(msg.id)} disabled={busy || (visibleIds.length >= 100 && !checked.includes(msg.id))}
                  onChange={e => setChecked(e.target.checked ? [...visibleIds,msg.id] : visibleIds.filter(id => id !== msg.id))} />
                <button
                  disabled={busy}
                  onClick={() => selectMessage(msg)}
                  className={`flex items-start gap-3 min-w-0 flex-1 px-4 py-4 text-left hover:bg-gray-50 transition-colors ${selected?.id === msg.id ? 'bg-blue-50' : ''}`}
                >
                  <div className="mt-1.5 flex flex-col items-center gap-1 shrink-0">
                    <div className={`h-2 w-2 rounded-full ${msg.read ? 'bg-gray-200' : 'bg-blue-500'}`} />
                    {msg.responded && (
                      <svg className="h-3 w-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm truncate ${msg.read ? 'text-gray-700' : 'font-semibold text-gray-900'}`}>{msg.name}</p>
                      <span className="text-xs text-gray-400 shrink-0">{msg.company}</span>
                    </div>
                    <p className={`text-sm mt-0.5 truncate ${msg.read ? 'text-gray-500' : 'text-gray-700 font-medium'}`}>{msg.subject}</p>
                    <p className="text-xs text-gray-400 mt-1 truncate">{msg.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[11px] text-gray-400">
                        {new Date(msg.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {msg.responded && <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Yanıtlandı</span>}
                    </div>
                  </div>
                </button>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="px-5 py-12 text-center text-sm text-gray-400">Mesaj yok</p>
              )}
            </div>
          </div>

          {/* Detail */}
          {selected && (
            <div className="flex-1 min-w-0">
              <div className="rounded-xl bg-white border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{selected.subject}</h2>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 text-sm font-bold">
                        {selected.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{selected.name}</p>
                        <p className="text-xs text-gray-500">{selected.email} {selected.company && `· ${selected.company}`}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="lg:hidden rounded-lg p-2 text-gray-400 hover:bg-gray-100" onClick={() => setSelected(null)}>
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    <button disabled={busy} onClick={() => handleDelete([selected.id])} className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40" title="Mesajı sil" aria-label="Mesajı sil">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>

                <div className="border-t border-gray-100 pt-4 mt-6 space-y-2">
                  <p className="text-xs text-gray-400">
                    Alındı: {new Date(selected.createdAt).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                  {selected.responded && selected.respondedAt && (
                    <p className="text-xs text-emerald-600">
                      Yanıtlandı: {new Date(selected.respondedAt).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3 mt-4">
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    E-posta ile Yanıtla
                  </a>
                  {!selected.responded && (
                    <button
                      onClick={() => handleResponded(selected.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      Yanıtlandı Olarak İşaretle
                    </button>
                  )}
                  {selected.responded && (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      Yanıtlandı
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

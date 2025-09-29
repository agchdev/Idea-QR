// app/reviews/form/page.js
// Formulario sencillo que envía form_email y form_nickname al endpoint /api/reviews/check-and-save.
// Si la última 5★ es <7 minutos, el servidor la guardará junto al email/nickname.

'use client';

import { useState } from 'react';

export default function ReviewFormPage() {
  const [email, setEmail] = useState('');
  const [nick, setNick] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/reviews/check-and-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form_email: email,
          form_nickname: nick,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        setMsg(json.reason || json.error || 'No se pudo guardar.');
      } else {
        setMsg('¡Guardado! (última 5★ < 7 min)');
      }
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Guardar última reseña 5★ (si &lt; 7 min)</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">Correo (form_email)</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border p-2"
            placeholder="usuario@correo.com"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Nombre/Nickname (form_nickname)</label>
          <input
            type="text"
            required
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            className="w-full rounded-lg border p-2"
            placeholder="MiNick"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl border px-4 py-2"
        >
          {loading ? 'Comprobando…' : 'Comprobar y guardar'}
        </button>
      </form>

      {msg && <p className="mt-4 text-sm opacity-80">{msg}</p>}
    </main>
  );
}

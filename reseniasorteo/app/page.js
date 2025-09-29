'use client';

import { useEffect, useState } from 'react';

/* Modal sencillo con acento naranja */
function Modal({ open, type = 'success', title, message, onClose }) {
  if (!open) return null;
  const isOk = type === 'success';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div
          className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full
          ${isOk ? 'bg-orange-100' : 'bg-red-100'}`}
        >
          <span className={`text-2xl ${isOk ? 'text-orange-600' : 'text-red-600'}`}>
            {isOk ? '✓' : '⚠'}
          </span>
        </div>
        <h2 className="text-lg font-semibold text-gray-900">
          {title ?? (isOk ? '¡Inscrito en el sorteo!' : 'No se pudo verificar')}
        </h2>
        {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className={`rounded-xl px-4 py-2 text-sm font-medium text-white
              ${isOk ? 'bg-orange-600 hover:bg-orange-700' : 'bg-red-600 hover:bg-red-700'}`}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  // 3 pasos: 1 datos → 2 reseña → 3 verificar
  const [step, setStep] = useState(1);

  // Campos del formulario (CONTROLADOS para poder persistir en sessionStorage)
  const [email, setEmail] = useState('');
  const [nick, setNick]   = useState('');

  // Estado UI
  const [loading, setLoading] = useState(false);

  // Modal resultado
  const [open, setOpen] = useState(false);
  const [resultType, setResultType] = useState('success'); // 'success' | 'error'
  const [resultMsg, setResultMsg] = useState('');

  // === sessionStorage: CARGAR al entrar
  useEffect(() => {
    try {
      const e = sessionStorage.getItem('sorteo_email');
      const n = sessionStorage.getItem('sorteo_nick');
      if (e) setEmail(e);
      if (n) setNick(n);
    } catch { /* no-op (SSR/privacidad) */ }
  }, []);

  // === sessionStorage: GUARDAR en cada cambio
  useEffect(() => {
    try {
      if (email) sessionStorage.setItem('sorteo_email', email);
      else sessionStorage.removeItem('sorteo_email');
    } catch {}
  }, [email]);

  useEffect(() => {
    try {
      if (nick) sessionStorage.setItem('sorteo_nick', nick);
      else sessionStorage.removeItem('sorteo_nick');
    } catch {}
  }, [nick]);

  useEffect(() => {
    const onEsc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

async function verifyAndSave() {
  setLoading(true);
  try {
    const res = await fetch('/api/reviews/check-and-save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form_email: email.trim(), form_nickname: nick.trim() }),
    });

    let json = null;
    try { json = await res.json(); } catch {}

    if (!res.ok || !json?.ok) {
      // Mensaje base
      let msg = json?.error || 'No se pudo verificar la reseña.';

      // Si el servidor envió código, añádelo
      if (json?.code) msg += ` (${json.code})`;

      // Si estamos en dev (_verbose) y hay detalles útiles, pégalos
      if (json?._verbose && json?.details) {
        msg += ` → detalles: ${JSON.stringify(json.details)}`;
      }

      setResultType('error');
      setResultMsg(msg);
      setOpen(true);
      return;
    }

    setResultType('success');
    setResultMsg('¡Ya estás inscrito en el sorteo!');
    setOpen(true);
  } catch (err) {
    setResultType('error');
    setResultMsg(err.message || 'Error inesperado.');
    setOpen(true);
  } finally {
    setLoading(false);
  }
}

  return (
    <main className="min-h-screen bg-white">
      {/* Cabecera con acento naranja */}
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold text-gray-900">
            Reseñas · <span className="text-orange-600">Sorteo</span>
          </h1>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
            Paso {step} de 3
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-8">
        {/* Barra de progreso */}
        <div className="mb-8 h-2 w-full rounded-full bg-orange-100">
          <div
            className="h-2 rounded-full bg-orange-500 transition-all"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* PASO 1: Datos */}
        <div style={{ display: step === 1 ? 'block' : 'none' }}>
          <div className="rounded-2xl border p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">1. Tus datos</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-gray-700">Correo</label>
                <input
                  id="sorteo-email"
                  type="email"
                  placeholder="usuario@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-gray-900 outline-none ring-orange-500 focus:ring-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-700">Nombre / Nickname</label>
                <input
                  id="sorteo-nick"
                  type="text"
                  placeholder="MiNick"
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-gray-900 outline-none ring-orange-500 focus:ring-2"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>

        {/* PASO 2: Deja tu reseña */}
        <div style={{ display: step === 2 ? 'block' : 'none' }}>
          <div className="rounded-2xl border p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-gray-900">2. Deja tu reseña en Google</h2>
            <p className="text-sm text-gray-600">
              Abre tu ficha en Google Maps y publica una reseña con <strong className="text-orange-600">5 estrellas</strong>.
              Después vuelve y pulsa “Ya he dejado la reseña”.
            </p>

            {/* Enlace opcional a tu ficha */}
            {/* <a href="https://g.page/r/TU_ID" target="_blank" className="mt-3 inline-block text-orange-600 underline">
              Abrir en Google Maps
            </a> */}

            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Atrás
              </button>
              <button
                onClick={() => setStep(3)}
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700"
              >
                Ya he dejado la reseña
              </button>
            </div>
          </div>
        </div>

        {/* PASO 3: Verificar y guardar */}
        <div style={{ display: step === 3 ? 'block' : 'none' }}>
          <div className="rounded-2xl border p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-gray-900">3. Verificar</h2>
            <p className="text-sm text-gray-600">
              Comprobaremos si tu última reseña de <strong className="text-orange-600">5★</strong> se publicó en los
              últimos <strong>7 minutos</strong>. Si es así, te inscribiremos y guardaremos tus datos.
            </p>

            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => setStep(2)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Atrás
              </button>
              <button
                onClick={verifyAndSave}
                disabled={loading}
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {loading ? 'Verificando…' : 'Verificar y guardar'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modal resultado */}
      <Modal
        open={open}
        type={resultType}
        message={resultMsg}
        onClose={() => setOpen(false)}
      />
    </main>
  );
}

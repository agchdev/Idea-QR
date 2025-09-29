'use client';
import { useEffect, useMemo, useState } from 'react';

export default function useSorteoFlow() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [resultType, setResultType] = useState('success');
  const [resultMsg, setResultMsg] = useState('');

  // Si prefieres NO “controlar” los inputs, leeremos sus valores por ID.
  const canContinueFromStep1 = true;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setResultOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const goPrev = () => setStep((s) => Math.max(1, s - 1));
  const goTo = (n) => setStep(n);

  async function verifyAndSave() {
    setLoading(true);
    try {
      // ✅ Leemos tus inputs EXISTENTES por ID (sin tocar clases ni convertirlos en “controlled”)
      const email = document.getElementById('sorteo-email')?.value?.trim() || '';
      const nick  = document.getElementById('sorteo-nick')?.value?.trim()  || '';

      if (!email || !nick) {
        setResultType('error');
        setResultMsg('Falta correo o nombre.');
        setResultOpen(true);
        setLoading(false);
        return;
      }

      const res = await fetch('/api/reviews/check-and-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form_email: email, form_nickname: nick }),
      });
      const json = await res.json();

      if (res.ok && json.ok) {
        setResultType('success');
        setResultMsg('¡Ya estás inscrito en el sorteo!');
      } else {
        setResultType('error');
        setResultMsg(json?.reason || json?.error || 'No se pudo verificar la reseña.');
      }
      setResultOpen(true);
    } catch (err) {
      setResultType('error');
      setResultMsg(err.message || 'Error inesperado.');
      setResultOpen(true);
    } finally {
      setLoading(false);
    }
  }

  return {
    step, goTo, goPrev,
    loading, verifyAndSave,
    resultOpen, resultType, resultMsg, closeResult: () => setResultOpen(false),
  };
}

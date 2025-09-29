// app/api/reviews/check-and-save/route.js
import { NextResponse } from 'next/server';
import { upsertGoogleReview, normalizeGoogleReview } from '@/lib/reviewsRepo';

const SEVEN_MINUTES_MS = 7 * 60 * 1000;

function respond(status, payload) {
  // Si estás en dev, añade un flag para mostrar detalles en el cliente
  const verbose = process.env.NODE_ENV !== 'production';
  return NextResponse.json(
    verbose ? { ...payload, _verbose: true } : payload,
    { status }
  );
}

async function fetchGoogleReviews() {
  const apiKey = process.env.GOOGLE_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return respond(500, {
      ok: false,
      code: 'ENV_MISSING',
      error: 'Faltan GOOGLE_API_KEY o GOOGLE_PLACE_ID en .env',
      details: { GOOGLE_API_KEY: !!apiKey, GOOGLE_PLACE_ID: !!placeId },
    });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', placeId);
  url.searchParams.set('fields', 'reviews');
  url.searchParams.set('key', apiKey);

  try {
    const res = await fetch(url.toString(), { cache: 'no-store' });

    if (!res.ok) {
      const body = await res.text().catch(() => '(sin body)');
      return respond(502, {
        ok: false,
        code: 'GOOGLE_FETCH_NOT_OK',
        error: `Google Places respondió ${res.status} ${res.statusText}`,
        details: { body },
      });
    }

    const data = await res.json();
    return respond(200, { ok: true, reviews: data?.result?.reviews ?? [] });
  } catch (e) {
    return respond(500, {
      ok: false,
      code: 'GOOGLE_FETCH_ERROR',
      error: e.message || 'Error llamando a Google',
    });
  }
}

export async function POST(req) {
  try {
    const { form_email, form_nickname } = await req.json().catch(() => ({}));
    if (!form_email || !form_nickname) {
      return respond(400, {
        ok: false,
        code: 'BAD_REQUEST',
        error: 'Faltan form_email o form_nickname',
      });
    }

    // 1) Traer reseñas (esta función ya devuelve NextResponse)
    const fetched = await fetchGoogleReviews();

    // Si fetched ya es una NextResponse, devuélvela tal cual
    if ('body' in fetched) return fetched;

    // Si llegamos aquí es porque hubo respond(200, { ok:true, reviews })
    const { reviews } = await fetched.json();

    if (!reviews?.length) {
      return respond(200, {
        ok: false,
        code: 'NO_REVIEWS_FROM_GOOGLE',
        error: 'No hay reseñas devueltas por Google',
      });
    }

    const fiveStars = reviews
      .filter((r) => Number(r.rating) === 5)
      .sort((a, b) => {
        const ta = a.publishTime ? new Date(a.publishTime).getTime() : Number(a.time) * 1000;
        const tb = b.publishTime ? new Date(b.publishTime).getTime() : Number(b.time) * 1000;
        return tb - ta;
      });

    const latest = fiveStars[0];
    if (!latest) {
      return respond(200, {
        ok: false,
        code: 'NO_5STAR',
        error: 'No hay reseñas de 5★',
      });
    }

    const latestMs = latest.publishTime
      ? new Date(latest.publishTime).getTime()
      : Number(latest.time) * 1000;

    const diff = Date.now() - latestMs;
    const isRecent = diff >= 0 && diff < SEVEN_MINUTES_MS;

    if (!isRecent) {
      return respond(200, {
        ok: false,
        code: 'NOT_RECENT',
        error: 'La última reseña 5★ no es reciente (<7 min)',
        details: { minutesAgo: Math.floor(diff / 60000) },
      });
    }

    try {
      const normalized = normalizeGoogleReview(latest);
      const saved = await upsertGoogleReview({
        ...normalized,
        form_email: form_email.toLowerCase(),
        form_nickname,
      });

      return respond(200, { ok: true, code: 'SAVED', saved, within7min: true });
    } catch (dbErr) {
      return respond(500, {
        ok: false,
        code: 'SUPABASE_UPSERT_ERROR',
        error: 'Error guardando en base de datos',
        details: { message: dbErr.message },
      });
    }
  } catch (err) {
    return respond(500, {
      ok: false,
      code: 'UNCAUGHT',
      error: err.message || 'Error inesperado en servidor',
    });
  }
}

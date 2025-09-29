import { supabaseAdmin } from './supabaseAdmin.js';

export async function upsertGoogleReview(row) {
  const { data, error } = await supabaseAdmin
    .from('google_reviews')
    .upsert(row, {
      onConflict: 'author_display_name,publish_time,review_text',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export function normalizeGoogleReview(googleReview) {
  const isoPublishTime = googleReview?.publishTime
    ? googleReview.publishTime
    : googleReview?.time
    ? new Date(Number(googleReview.time) * 1000).toISOString()
    : new Date().toISOString();

  const rating = Number(googleReview?.rating ?? 0);
  const review_text = googleReview?.text ?? '';
  const text_language_code =
    googleReview?.textLanguageCode ?? googleReview?.language ?? null;

  const author_display_name =
    googleReview?.authorAttribution?.displayName ??
    googleReview?.author_name ??
    'Usuario';

  const author_uri =
    googleReview?.authorAttribution?.uri ??
    googleReview?.author_url ??
    null;

  const author_photo_uri =
    googleReview?.authorAttribution?.photoURI ??
    googleReview?.profile_photo_url ??
    null;

  const relative_publish_time =
    googleReview?.relativePublishTimeDescription ?? null;

  return {
    rating,
    review_text,
    publish_time: isoPublishTime,
    relative_publish_time,
    text_language_code,
    author_display_name,
    author_uri,
    author_photo_uri,
    source: googleReview ?? null,
  };
}

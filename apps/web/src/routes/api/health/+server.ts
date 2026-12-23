import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { getContext } from '#lib/server/context.ts';
import type { RequestHandler } from './$types';

/** Vérification de santé publique : l'application et la base répondent. Ne renvoie aucune donnée. */
export const GET: RequestHandler = async () => {
  try {
    const { db } = await getContext();
    await db.execute(sql`select 1`);
    return json({ ok: true }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return json({ ok: false }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
};

import type { RequestEvent } from '@sveltejs/kit';
import { VERCEL } from '$app/env/private';
import { clientAddressFrom } from './modules/identity/client-address.ts';

/** Adresse du client d'une requête, de la source la plus fiable disponible (voir clientAddressFrom). */
export function clientAddress(event: Pick<RequestEvent, 'request' | 'getClientAddress'>): string | null {
  return clientAddressFrom(event.request.headers, () => event.getClientAddress(), VERCEL === '1');
}

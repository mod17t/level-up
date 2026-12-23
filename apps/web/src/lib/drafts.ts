// Brouillons locaux : le code tapé est gardé dans le navigateur (localStorage) jusqu'à ce que le serveur l'ait.
// Il survit à un rechargement, à une fermeture d'onglet, à une erreur du serveur ou à une coupure réseau.
// Tout accès au stockage est protégé : navigation privée, quota plein ou stockage désactivé ne cassent rien.

interface Stored {
  code: string;
  /** Brouillon du serveur au moment de l'enregistrement local : s'il a changé depuis (autre appareil), le local est périmé. */
  base: string | null;
  at: number;
}

const PREFIX = 'level-up:brouillon:';
const MAX_LENGTH = 50_000;

function storage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}

export function createDraftStore(slug: string) {
  const key = PREFIX + slug;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const remove = () => {
    try {
      storage()?.removeItem(key);
    } catch {
      /* stockage indisponible : rien à faire */
    }
  };

  return {
    /** Brouillon local à reprendre, ou null s'il n'y en a pas, ou s'il est périmé (le serveur a reçu un autre code depuis). */
    restore(serverDraft: string | null): string | null {
      try {
        const raw = storage()?.getItem(key);
        if (!raw) return null;
        const stored = JSON.parse(raw) as Partial<Stored>;
        if (typeof stored.code !== 'string' || (stored.base ?? null) !== (serverDraft ?? null)) {
          remove();
          return null;
        }
        return stored.code;
      } catch {
        remove();
        return null;
      }
    },
    /** Enregistre le code (après une courte pause de frappe, ou tout de suite). */
    save(code: string, serverDraft: string | null, immediate = false) {
      clearTimeout(timer);
      const write = () => {
        try {
          if (code === serverDraft || code.length > MAX_LENGTH) remove();
          else storage()?.setItem(key, JSON.stringify({ code, base: serverDraft ?? null, at: Date.now() } satisfies Stored));
        } catch {
          /* quota plein, stockage désactivé : le brouillon reste au moins à l'écran */
        }
      };
      if (immediate) write();
      else timer = setTimeout(write, 400);
    },
    /** Le serveur a le code : le brouillon local n'est plus utile. */
    clear() {
      clearTimeout(timer);
      remove();
    },
  };
}

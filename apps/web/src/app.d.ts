import type { Learner, Session } from '#lib/server/modules/identity/types.ts';

declare global {
  namespace App {
    interface Error {
      message: string;
      /** Identifiant d'une erreur inattendue, à retrouver dans les journaux du serveur. */
      id?: string;
    }
    interface Locals {
      learner: Learner | null;
      session: Session | null;
    }
  }
}

export {};

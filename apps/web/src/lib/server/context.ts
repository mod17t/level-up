// Composition de l'application : une seule instance des services par processus serveur.
import { DATABASE_URL, SQL_SANDBOX_SNAPSHOT_ID, MYSQL57_ADDR, MYSQL84_ADDR } from '$app/env/private';
import { dev } from '$app/env';
import { createDb, type Db } from './db';
import { IdentityService } from './modules/identity/service';
import { LearningService } from './modules/learning/service';
import { ProgressService } from './modules/progress/service.ts';
import { createGrader, javaMode } from './modules/grading';
import { SqlEngineService } from './modules/sql-engine/index.ts';
import { AtelierService } from './modules/atelier/service.ts';
import { SecondFactorService } from './modules/identity/second-factor.ts';
import { PasskeyService } from './modules/identity/passkeys.ts';
import { ExamService } from './modules/exams/service.ts';

export interface AppContext {
  db: Db;
  identity: IdentityService;
  learning: LearningService;
  progress: ProgressService;
  sqlEngine: SqlEngineService;
  atelier: AtelierService;
  secondFactor: SecondFactorService;
  passkeys: PasskeyService;
  exams: ExamService;
}

let context: Promise<AppContext> | undefined;

export function getContext(): Promise<AppContext> {
  context ??= (async () => {
    // Sur Vercel, le disque est en lecture seule et propre à chaque instance : une base PGlite locale y échouerait
    // ou perdrait les données à chaque redémarrage. On refuse de démarrer avec un message explicite (journalisé).
    if (!DATABASE_URL && process.env.VERCEL) {
      throw new Error(
        `DATABASE_URL n’est pas définie pour ce déploiement Vercel (${process.env.VERCEL_ENV ?? 'inconnu'}) : ajoute-la dans les variables d’environnement du projet.`,
      );
    }
    const db = await createDb(DATABASE_URL ?? 'pglite:.data/pglite', `${process.cwd()}/drizzle`);
    const sqlEngine = new SqlEngineService(db, SQL_SANDBOX_SNAPSHOT_ID);
    const grader = createGrader({
      sqlSnapshotId: () => sqlEngine.snapshotId(),
      javaSnapshotReady: () => sqlEngine.javaReady(),
      cSnapshotReady: () => sqlEngine.cReady(),
      // Sur Vercel, la sandbox de l'apprenant corrige le Java et le C. Ailleurs, seuls la JVM et le gcc de la machine sont disponibles, et
      // ils exécutent le code SANS isolation (fichiers et réseau du serveur) : acceptable en développement, refusé dans
      // une application construite (vite build, vite preview, serveur Node), sauf dérogation explicite réservée aux
      // tests et à la CI (LEVEL_UP_UNSAFE_LOCAL_JAVA=1).
      ...javaMode(process.env, dev),
      ...(MYSQL57_ADDR ? { mysql57Addr: MYSQL57_ADDR } : {}),
      ...(MYSQL84_ADDR ? { mysql84Addr: MYSQL84_ADDR } : {}),
    });
    const progress = new ProgressService(db, grader);
    const learning = new LearningService(db, grader, (...args) => progress.onChallengeSucceeded(...args));
    return {
      db,
      identity: new IdentityService(db),
      learning,
      progress,
      sqlEngine,
      atelier: new AtelierService(db),
      secondFactor: new SecondFactorService(db),
      passkeys: new PasskeyService(db),
      exams: new ExamService(db, grader),
    };
  })();
  // Un échec au démarrage (base indisponible…) ne doit pas rester mémorisé : on réessaiera à la requête suivante.
  context.catch(() => {
    context = undefined;
  });
  return context;
}

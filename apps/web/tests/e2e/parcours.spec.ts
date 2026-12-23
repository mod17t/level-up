// Parcours complet de l'apprenant, dans l'ordre : création du compte, connexion, exercices, réglages, mobile.
// Les tests partagent la même base (un seul compte) : ils s'exécutent en série.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { counterAt, hotp } from '../../src/lib/server/modules/identity/totp.ts';

const SETUP_TOKEN = 'jeton-de-test-e2e';
const EMAIL = 'moi@example.com';
const PASSWORD = 'une phrase de passe assez longue';
const PHP = 'cameras-les-plus-bavardes';
const SQL = 'amendes-non-payees';

test.describe.configure({ mode: 'serial' });

/** Contenu compilé (généré par `pnpm build`, lu une fois le serveur prêt). */
function exercise(slug: string): { solution: string; starter: string; title: string } {
  const bundle = JSON.parse(readFileSync(new URL('../../src/lib/server/generated/content.json', import.meta.url), 'utf8'));
  return bundle.exercises.find((e: { slug: string }) => e.slug === slug);
}

/** Erreurs de console et exceptions de la page ; `allowed` liste les messages attendus (réponses d'erreur voulues). */
function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return {
    expectClean(allowed: RegExp[] = []) {
      expect(errors.filter((e) => !allowed.some((a) => a.test(e)))).toEqual([]);
    },
  };
}

async function fillLogin(page: Page, password = PASSWORD) {
  await page.getByLabel('E-mail').fill(EMAIL);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
}

async function login(page: Page) {
  await page.goto('/login');
  await fillLogin(page);
  await expect(page).toHaveURL('/');
}

/** Remplace le contenu de l'éditeur CodeMirror (une fois chargé). */
async function typeCode(page: Page, code: string) {
  const editor = page.locator('.cm-content');
  await expect(editor).toBeVisible();
  // Saisie clavier (et non fill(), dont le collage HTML crée des attributs style refusés par la CSP).
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace'); // effacement par CodeMirror (commande), pas par l'édition native du navigateur
  await page.keyboard.insertText(code);
}

async function editorText(page: Page) {
  await expect(page.locator('.cm-content')).toBeVisible();
  return page.locator('.cm-content').evaluate((el) => (el as HTMLElement).innerText);
}

/** Ouvre un challenge du parcours : si le cours de l'étape n'est pas lu, la page d'étape s'affiche d'abord. */
async function openExercise(page: Page, slug: string) {
  await page.goto(`/exercices/${slug}`);
  if (new URL(page.url()).pathname.startsWith('/parcours/')) await page.getByRole('button', { name: /J'ai lu le cours/ }).click();
  await expect(page).toHaveURL(`/exercices/${slug}`);
}

const submitButton = (page: Page) => page.getByRole('button', { name: /Soumettre|Correction en cours/ });

test('sans compte, tout mène à la création du compte', async ({ page }) => {
  const c = watchConsole(page);
  for (const path of ['/', '/reglages', `/exercices/${PHP}`, '/login']) {
    await page.goto(path);
    await expect(page).toHaveURL('/setup');
  }
  await expect(page.getByRole('heading', { name: 'Bienvenue' })).toBeVisible();
  const health = await page.request.get('/api/health');
  expect(health.status()).toBe(200);
  c.expectClean();
});

test('création du compte : jeton exigé, puis connecté', async ({ page }) => {
  const c = watchConsole(page);
  await page.goto('/setup');
  await page.getByLabel('Jeton de création').fill('mauvais-jeton');
  await page.getByLabel('E-mail').fill(EMAIL);
  await page.getByLabel('Mot de passe').fill(PASSWORD);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page.getByRole('alert')).toHaveText('Jeton de création invalide.');

  await page.getByLabel('Jeton de création').fill(SETUP_TOKEN);
  await page.getByLabel('Mot de passe').fill(PASSWORD);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: "Aujourd'hui" })).toBeVisible();
  // Les inscriptions sont fermées.
  await page.goto('/setup');
  await expect(page).toHaveURL('/');
  c.expectClean([/status of 403/]);
});

test('déconnexion, redirections, puis connexion', async ({ page, context }) => {
  const c = watchConsole(page);
  await login(page);
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL('/login');
  for (const path of ['/', '/reglages', `/exercices/${PHP}`, '/setup']) {
    await page.goto(path);
    await expect(page).toHaveURL('/login');
  }
  expect((await context.cookies()).filter((k) => k.httpOnly && k.value)).toEqual([]);

  await fillLogin(page, 'pas le bon mot de passe');
  await expect(page.getByRole('alert')).toHaveText('E-mail ou mot de passe incorrect.');
  await expect(page.getByLabel('E-mail')).toHaveValue(EMAIL);

  // Téléphone lent : l'e-mail saisi avant la fin du chargement survit à l'hydratation.
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 });
  await page.goto('/login', { waitUntil: 'commit' });
  await page.getByLabel('E-mail').fill(EMAIL);
  // Le bouton de clé d'accès n'apparaît qu'au montage : la page est alors hydratée.
  await expect(page.getByRole('button', { name: 'Se connecter avec une clé d’accès' })).toBeVisible();
  await expect(page.getByLabel('E-mail')).toHaveValue(EMAIL);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await login(page);
  c.expectClean([/status of 400/]);
});

test('le cours avant le challenge : page d’étape, vérification, puis encadré « À savoir »', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto(`/exercices/${PHP}`);
  await expect(page).toHaveURL(new RegExp(`/parcours/algorithmes/compter-avec-un-tableau-associatif\\?avant=${PHP}$`));
  await expect(page.getByText(`Avant « ${exercise(PHP).title} » : le cours de l'étape.`)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Objectifs' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Le cours', level: 2 })).toBeVisible();
  // « Vérifie-toi » : la réponse reste repliée tant qu'on ne l'ouvre pas.
  const check = page.locator('#verifie details.check').first();
  await expect(check.locator('.prose')).toBeHidden();
  await check.locator('summary').click();
  await expect(check.locator('.prose')).toBeVisible();
  await expect(page.getByText('Réponses vues : 1/2')).toBeVisible();
  await expect(page.getByText(/Le bilan de l'étape s'affiche quand ses challenges sont réussis/)).toBeVisible();
  await page.getByRole('button', { name: `J'ai lu le cours : ouvrir « ${exercise(PHP).title} »` }).click();
  await expect(page).toHaveURL(`/exercices/${PHP}`);
  await expect(page.getByText('À savoir pour ce challenge')).toBeVisible();
  // Avant la première soumission, la liste de ce qui sera vérifié est à côté de l'éditeur.
  await expect(page.getByRole('heading', { name: 'Ce qui sera vérifié' })).toBeVisible();
  // Cours lu : les autres challenges de l'étape s'ouvrent directement.
  await page.goto('/exercices/compter-en-un-passage');
  await expect(page).toHaveURL('/exercices/compter-en-un-passage');
  await page.getByRole('link', { name: "Revoir le cours de l'étape" }).click();
  await expect(page.getByRole('heading', { name: 'Compter avec un tableau associatif', level: 1 })).toBeVisible();
  await expect(page.getByText('Cours lu.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rappel express' })).toHaveCount(0);
  // Étape suivante, cours pas encore lu : un rappel express sur le cours déjà lu ouvre la page.
  await page.goto('/parcours/algorithmes/la-recherche-binaire');
  const warm = page.locator('section.warm');
  await expect(warm.getByRole('heading', { name: 'Rappel express' })).toBeVisible();
  await expect(warm.getByRole('link', { name: /Compter avec un tableau associatif/ })).toBeVisible();
  await expect(warm.locator('details.check .prose').first()).toBeHidden();
  c.expectClean();
});

test('exercice PHP : échec avec messages, solution invisible', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto(`/exercices/${PHP}`);
  await expect(page.getByRole('heading', { name: exercise(PHP).title })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Solution commentée' })).toHaveCount(0);

  await submitButton(page).click();
  await expect(page.getByRole('heading', { name: /^Résultat : \d+ vérifications? sur \d+/ })).toBeVisible();
  await expect(page.getByText('plus bavarde').first()).toBeVisible();
  await expect(submitButton(page)).toHaveText('Soumettre');
  await expect(submitButton(page)).toBeEnabled();
  await expect(page.getByText('Tentative 2')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Solution commentée' })).toHaveCount(0);
  expect(await page.content()).not.toContain('uksort');
  c.expectClean();
});

test('brouillon : survit à un rechargement, puis mise de côté et reprise', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto(`/exercices/${PHP}`);
  const draft = '<?php\n// brouillon en cours de frappe\n';
  await typeCode(page, draft);
  // Sortie de l'éditeur au clavier annoncée, et reliée au champ pour les lecteurs d'écran (SITE-14).
  const hint = page.getByText('Tab indente ; pour sortir de l’éditeur au clavier : Échap puis Tab.');
  await expect(hint).toBeVisible();
  await expect(page.locator('.cm-content')).toHaveAttribute('aria-describedby', (await hint.getAttribute('id'))!);
  await page.waitForTimeout(800); // enregistrement local après une courte pause de frappe
  await page.reload();
  await expect(page.getByText('Brouillon non envoyé restauré depuis ce navigateur.')).toBeVisible();
  expect(await editorText(page)).toContain('brouillon en cours de frappe');

  await page.getByRole('button', { name: 'Mettre de côté' }).click();
  await expect(page).toHaveURL(`/?de-cote=${PHP}`);
  await expect(page.getByRole('status')).toContainText('est mis de côté');
  // R7 : un challenge mis de côté apparaît dans la révision, rubrique « Mis de côté ».
  await page.getByRole('link', { name: 'Révision' }).first().click();
  const parked = page.locator('section', { has: page.getByRole('heading', { name: 'Mis de côté' }) });
  await expect(parked).toContainText(exercise(PHP).title);

  await parked.getByRole('link', { name: 'Reprendre' }).click();
  await expect(page).toHaveURL(`/exercices/${PHP}`);
  expect(await editorText(page)).toContain('brouillon en cours de frappe');
  await expect(page.getByRole('heading', { name: 'Solution commentée' })).toHaveCount(0);
  c.expectClean();
});

test('navigation interne entre deux exercices : l’éditeur et le brouillon suivent l’exercice', async ({ page }) => {
  const c = watchConsole(page);
  const other = 'les-zones-les-plus-actives'; // exercice voisin, même étape que PHP
  await login(page);
  await openExercise(page, PHP);
  await typeCode(page, '<?php // code de l’exercice précédent');
  await page.waitForTimeout(800);
  // Lien interne (pas de rechargement) : la page est réutilisée par SvelteKit.
  await page.locator(`a.sib[href="/exercices/${other}"]`).click();
  await expect(page).toHaveURL(`/exercices/${other}`);
  await page.waitForTimeout(800);
  const text = await editorText(page);
  expect(text).not.toContain('exercice précédent');
  expect(text.replace(/\s+/g, '')).toContain(exercise(other).starter.replace(/\s+/g, '').slice(0, 40));
  // Le brouillon du voisin n'a pas été écrasé par le code de PHP, et celui de PHP est intact.
  const stored = await page.evaluate(() => Object.values(localStorage).join('\n'));
  expect(stored.split('exercice précédent').length - 1).toBe(1);
  await page.locator(`a.sib[href="/exercices/${PHP}"]`).click();
  await expect(page).toHaveURL(`/exercices/${PHP}`);
  expect(await editorText(page)).toContain('exercice précédent');
  c.expectClean();
});

test('serveur injoignable pendant une soumission : message clair, code conservé, bouton réactivé', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto(`/exercices/${PHP}`);
  await typeCode(page, '<?php\n// code précieux\n');
  await page.route('**/exercices/**', (route) => (route.request().method() === 'POST' ? route.abort('internetdisconnected') : route.continue()));
  await submitButton(page).click();
  await expect(page.getByRole('alert')).toContainText('Ton code est conservé');
  expect(await editorText(page)).toContain('code précieux');
  await expect(submitButton(page)).toHaveText('Soumettre');
  await expect(submitButton(page)).toBeEnabled();

  // Erreur 500 du serveur : même chose, pas de page d'erreur à la place de l'exercice.
  await page.unroute('**/exercices/**');
  await page.route('**/exercices/**', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 504, contentType: 'text/plain', body: 'FUNCTION_INVOCATION_TIMEOUT' }) : route.continue(),
  );
  await submitButton(page).click();
  await expect(page.getByRole('alert')).toContainText('trop de temps');
  expect(await editorText(page)).toContain('code précieux');
  await expect(submitButton(page)).toBeEnabled();
  await page.unroute('**/exercices/**');
  // Erreurs attendues : la requête coupée (journalisée par SvelteKit) et la réponse 504.
  c.expectClean([/ERR_INTERNET_DISCONNECTED/, /Failed to fetch/, /status of 504/]);
});

test('exercice PHP : réussite, puis solution commentée visible', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto(`/exercices/${PHP}`);
  await typeCode(page, exercise(PHP).solution);
  // Raccourci clavier depuis l'éditeur : Ctrl + Entrée soumet (sans insérer de ligne).
  await page.keyboard.press('Control+Enter');
  await expect(page.getByText(/Challenge réussi en \d+ tentatives?/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Solution commentée' })).toBeVisible();
  await expect(page.locator('.solution pre')).toContainText('uksort');
  // Toujours réussi après rechargement, et sur l'accueil.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Solution commentée' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByText(/Ta semaine/)).toBeVisible();
  await expect(page.getByText(/1 challenge réussi/)).toBeVisible();
  c.expectClean();
});

test('exercice SQL sans moteur préparé : message clair, tentative non comptée', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await openExercise(page, SQL);
  await expect(page.getByText('Tentative 1')).toBeVisible();
  await submitButton(page).click();
  await expect(page.getByRole('alert')).toHaveText('Le moteur SQL n’est pas encore préparé : ouvre Réglages pour le préparer.');
  await expect(page.getByText('Tentative 1')).toBeVisible();
  await expect(submitButton(page)).toBeEnabled();
  c.expectClean([/status of 503/]);
});

test('réglages : état du moteur SQL', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.getByRole('link', { name: 'Réglages' }).click();
  await expect(page.getByRole('heading', { name: 'Réglages' })).toBeVisible();
  await expect(page.getByText('pas encore préparé.')).toBeVisible();
  // On ne clique pas : la préparation appellerait Vercel Sandbox.
  await expect(page.getByRole('button', { name: 'Préparer le moteur' })).toBeEnabled();
  c.expectClean();
});

test('parcours, saison, exercice, puis fiche de notion et recherche dans le référentiel', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.getByRole('link', { name: 'Parcours' }).click();
  await expect(page.getByRole('heading', { name: 'Parcours', level: 1 })).toBeVisible();
  // Feuille de route : les 5 paliers, et les saisons à venir affichées sans lien (la dernière saison, écrite en dernier).
  for (const tier of ['Débutant', 'Intermédiaire', 'Avancé', 'Élite', 'Crack']) await expect(page.getByRole('heading', { name: tier, level: 2 })).toBeVisible();
  await expect(page.locator('.planned', { hasText: 'Le niveau des grandes boîtes' })).toContainText('À venir');
  await page.getByRole('link', { name: /Saison 2\b/ }).click();
  await expect(page.getByRole('heading', { name: 'Les données', level: 1 })).toBeVisible();
  // Les étapes sont repliées sauf celle en cours : on ouvre l'étape 4.
  await page.locator('summary', { hasText: 'Le rapport des amendes' }).click();
  await expect(page.getByText('FLO-214')).toBeVisible();
  await page.getByRole('link', { name: /Amendes non payées par conducteur/ }).click();
  await expect(page.getByRole('navigation', { name: "Fil d'Ariane" })).toContainText('Saison 2');
  await page.goto('/parcours/les-donnees');
  await page.locator('summary', { hasText: 'Le rapport des amendes' }).click();
  await page.getByRole('link', { name: 'La jointure externe (LEFT JOIN)' }).click();
  await expect(page.getByRole('heading', { name: 'La jointure externe (LEFT JOIN)', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Amendes non payées par conducteur' })).toBeVisible();

  await page.getByRole('link', { name: 'Référentiel' }).first().click();
  await page.getByLabel('Rechercher une notion').fill('hachage');
  await page.getByRole('button', { name: 'Rechercher' }).click();
  await expect(page.getByRole('status')).toContainText('pour « hachage »');
  await expect(page.getByRole('link', { name: 'Le hachage pour compter et retrouver' })).toBeVisible();
  c.expectClean();
});

test('réglages : les aides d’orientation sont désactivées par défaut, puis activables', async ({ page }) => {
  await login(page);
  await page.goto('/reglages');
  await expect(page.getByText('désactivées', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Activer les aides' }).click();
  await expect(page.getByText('activées', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Désactiver les aides' }).click();
  await expect(page.getByText('désactivées', { exact: true })).toBeVisible();
});

test('quiz : réponse fausse sans la bonne réponse, puis réussite et question « Pourquoi ? »', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await openExercise(page, 'anatomie-d-un-ticket');
  await page.getByLabel('Les organisateurs veulent voir le classement pendant le tournoi.').check();
  await page.getByLabel('Le calcul des points.').check();
  await page.getByLabel('Je pose la question au responsable du ticket avant de coder.').check();
  await page.getByLabel('2', { exact: true }).check();
  await submitButton(page).click();
  await expect(page.getByText('Résultat : 2 vérifications sur 4 réussies')).toBeVisible();
  await expect(page.getByText('Réponse incorrecte.').first()).toBeVisible();

  await page.getByLabel('Une victoire rapporte 3 points, un nul 1, une défaite 0.').check();
  await page.getByLabel("L'export PDF du classement.").check();
  await submitButton(page).click();
  await expect(page.getByText('Challenge réussi en 2 tentatives.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Suivant : Les zones d'ombre/ })).toBeVisible();
  await page.getByLabel('Explique avec tes mots').fill('Parce que la règle appartient au règlement du tournoi, pas au développeur.');
  await page.getByRole('button', { name: "Enregistrer et voir l'explication" }).click();
  await expect(page.getByRole('heading', { name: "L'explication de référence" })).toBeVisible();
  c.expectClean();
});

test('prédiction : « presque » sur les blancs, puis réussite', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await openExercise(page, 'match-et-types-stricts');
  const output = page.getByLabel('Ce que ce code affiche, exactement');
  await output.fill('dans la course en tête en difficulté');
  await submitButton(page).click();
  await expect(page.getByText(/Presque/)).toBeVisible();
  await output.fill('dans la course\nen tête\nen difficulté');
  await submitButton(page).click();
  await expect(page.getByText(/Challenge réussi/)).toBeVisible();
  c.expectClean();
});

test('Parsons : construire la solution au clavier, intrus signalé, puis réussite', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await openExercise(page, 'une-branche-pour-le-ticket');
  const add = (text: string) => page.getByRole('button', { name: `Ajouter : ${text}`, exact: true }).click();
  await add('git push --force origin main');
  await submitButton(page).click();
  await expect(page.getByText('Un intrus s’est glissé dans ta solution.')).toBeVisible();
  await page.getByRole('button', { name: 'Retirer : git push --force origin main' }).click();
  for (const line of [
    'git switch main',
    'git pull',
    'git switch -c ARE-12-classement',
    'git add src/Standings.php tests/StandingsTest.php',
    'git push -u origin ARE-12-classement',
    `git commit -m "ARE-12 Calculer le classement d'un tournoi"`,
  ])
    await add(line);
  await submitButton(page).click();
  await expect(page.getByText("L'ordre n'est pas encore le bon.")).toBeVisible();
  await page.getByRole('button', { name: `Monter : git commit -m "ARE-12 Calculer le classement d'un tournoi"` }).press('Enter');
  await submitButton(page).click();
  await expect(page.getByText(/Challenge réussi/)).toBeVisible();
  c.expectClean();
});

test('aides d’orientation : une fois activées, révélées une à une', async ({ page }) => {
  await login(page);
  await openExercise(page, 'les-zones-d-ombre');
  await expect(page.getByText(/Elles sont désactivées/)).toBeVisible();
  await page.goto('/reglages');
  await page.getByRole('button', { name: 'Activer les aides' }).click();
  await expect(page.getByText('activées', { exact: true })).toBeVisible();
  await page.goto('/exercices/les-zones-d-ombre');
  await page.getByRole('button', { name: 'Afficher une aide (1/2)' }).click();
  await expect(page.getByText(/que se passe-t-il à la limite/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Afficher une aide (2/2)' })).toBeVisible();
  await page.goto('/reglages');
  await page.getByRole('button', { name: 'Désactiver les aides' }).click();
});

test('maîtrise : notions acquises sur la carte, révisions planifiées, rien n’est dû aujourd’hui', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto('/competences');
  await expect(page.getByRole('heading', { name: 'Compétences', level: 1 })).toBeVisible();
  // Réussi sans aide en palier libre : acquise. Exemple commenté réussi : seulement pratiquée.
  const arrays = page.locator('.map li', { hasText: 'Les tableaux PHP' });
  await expect(arrays).toContainText('acquise');
  await expect(page.locator('.map li', { hasText: 'Lire un ticket' })).toContainText('pratiquée');
  await expect(page.getByRole('heading', { name: 'Vers le niveau 2' })).toBeVisible();

  await page.goto('/revision');
  await expect(page.getByText('Rien à réviser pour le moment.')).toBeVisible();
  const upcoming = page.locator('section', { has: page.getByRole('heading', { name: 'Prochaines révisions' }) });
  await expect(upcoming).toContainText('Les tableaux PHP');
  await expect(upcoming).toContainText(/dans \d jours|demain/);

  // Lire une fiche la rend « découverte ».
  await page.goto('/referentiel/sql/coalesce');
  await expect(page.locator('.meta')).toContainText('découverte');
  c.expectClean();
});

test('Gym algo : motif caché, puis révélé après réussite ; SQL du jour', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto('/gym');
  await expect(page.getByRole('heading', { name: 'Gym algo', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Facile' })).toBeVisible();
  const row = page.locator('.ex li', { hasText: 'Une expression bien formée' });
  await expect(row).toContainText('À faire');
  await expect(page.getByText('Pile', { exact: true })).toHaveCount(0);
  // Un problème en Python indique la saison à partir de laquelle l'aborder.
  await expect(page.locator('.ex li', { hasText: 'Le prochain pic' })).toContainText(/Python · à partir de la saison \d+/);
  await expect(row).toContainText('PHP · ');

  await row.getByRole('link').click();
  // Chrono d'entretien, indicatif.
  await page.getByRole('button', { name: 'Démarrer le chrono' }).click();
  await expect(page.getByRole('timer')).toHaveText(/^\d\d:\d\d$/);
  await typeCode(page, exercise('expression-bien-formee').solution);
  await submitButton(page).click();
  await expect(page.getByText(/Challenge réussi en \d+ tentatives?/)).toBeVisible();
  await expect(page.locator('.solution .pattern')).toContainText('Pile');

  await page.goto('/gym');
  await expect(row).toContainText('Réussi');
  await expect(row.locator('.pattern')).toHaveText('Pile');

  await page.goto('/sql-du-jour');
  await expect(page.getByRole('heading', { name: 'SQL du jour', level: 1 })).toBeVisible();
  await expect(page.locator('.today h2')).not.toBeEmpty();
  await expect(page.getByRole('heading', { name: 'Toutes les requêtes' })).toBeVisible();
  await expect(page.locator('.others .ex li')).toHaveCount(5);
  await page.locator('.today a').click();
  await expect(page).toHaveURL(/\/exercices\//);
  c.expectClean();
});

test('Atelier IA : vérificateurs sans IA, checklist, fin du projet et galerie', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto('/atelier');
  await expect(page.getByRole('heading', { name: 'Atelier IA', level: 1 })).toBeVisible();
  await expect(page.getByText('Tes projets terminés apparaîtront ici')).toBeVisible();
  await page.getByRole('link', { name: /Ton Claude à toi/ }).click();
  await expect(page.getByRole('heading', { name: 'Le geste' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Marquer le projet comme terminé' })).toBeDisabled();

  // Un settings.json trop permissif : la simulation de lecture de .env échoue.
  const claudeMd =
    '# Le Pendu\n\nJeu du pendu en PHP.\n\n## Commandes\n\n- Lancer : `php bin/pendu.php`\n- Tests : `vendor/bin/phpunit`\n\n## Conventions\n\nTypage strict, une classe par fichier, un test avant chaque fonctionnalité, des messages en français.';
  await page.getByLabel('CLAUDE.md', { exact: true }).fill(claudeMd);
  await page.getByLabel('.claude/settings.json', { exact: true }).fill('{"permissions":{"allow":["Read"]}}');
  await page.getByRole('button', { name: 'Vérifier mes fichiers' }).click();
  const report = page.getByLabel('Rapport pour .claude/settings.json');
  await expect(report).toContainText('Simulation : Read(.env)');
  await expect(report).toContainText(/\d+ échecs?/);
  await expect(page.getByLabel('.claude/settings.json', { exact: true })).toHaveValue('{"permissions":{"allow":["Read"]}}');

  await page
    .getByLabel('.claude/settings.json', { exact: true })
    .fill(JSON.stringify({ permissions: { allow: ['Bash(git status)'], deny: ['Read(./**/.env*)', 'Bash(git push --force:*)'] } }));
  await page.getByRole('button', { name: 'Vérifier mes fichiers' }).click();
  await expect(report).toContainText('tout passe');
  await expect(page.getByLabel('Rapport pour CLAUDE.md')).toContainText('tout passe');

  for (const box of await page.locator('.checklist input[type=checkbox]').all()) await box.check();
  await page.getByRole('button', { name: 'Enregistrer la checklist' }).click();
  await expect(page.getByText('Enregistrée.')).toBeVisible();
  await page.locator('textarea[name=notes]').fill('Mon CLAUDE.md tient en 15 lignes.');
  await page.getByRole('button', { name: 'Enregistrer les notes' }).click();
  await expect(page.getByText('Enregistrées.')).toBeVisible();

  await page.getByRole('button', { name: 'Marquer le projet comme terminé' }).click();
  await expect(page.getByText(/Projet terminé le/)).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter à la galerie' }).click();
  await expect(page.getByRole('button', { name: 'Retirer de la galerie' })).toBeVisible();

  await page.goto('/atelier');
  const gallery = page.locator('section', { has: page.getByRole('heading', { name: 'Galerie' }) });
  await expect(gallery).toContainText('Ton Claude à toi');
  await expect(gallery).toContainText('Mon CLAUDE.md tient en 15 lignes.');
  c.expectClean();
});

test('sécurité : double authentification, code de secours, puis clé d’accès', async ({ page, context, browser }) => {
  const c = watchConsole(page);
  // Une autre session (autre navigateur), ouverte avant l'activation : elle sera fermée.
  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await login(other);
  await login(page);
  await page.goto('/reglages');
  await page.getByRole('link', { name: 'Gérer la sécurité du compte' }).click();
  await expect(page.getByRole('heading', { name: 'Sécurité', level: 1 })).toBeVisible();

  // Activer : mot de passe, QR code, premier code.
  await page.getByLabel('Ton mot de passe, pour confirmer').first().fill('mauvais mot de passe');
  await page.getByRole('button', { name: 'Configurer' }).click();
  await expect(page.getByText('Mot de passe incorrect.')).toBeVisible();
  await page.getByLabel('Ton mot de passe, pour confirmer').first().fill(PASSWORD);
  await page.getByRole('button', { name: 'Configurer' }).click();
  await expect(page.getByAltText(/QR code/)).toBeVisible();
  const secret = (await page.locator('.secret').innerText()).replace(/\s/g, '');
  await page.getByLabel('Code à 6 chiffres').fill(hotp(secret, counterAt(new Date())));
  await page.getByRole('button', { name: 'Activer' }).click();
  await expect(page.getByRole('heading', { name: 'Tes codes de secours' })).toBeVisible();
  const recovery = await page.locator('.codes code').allInnerTexts();
  expect(recovery).toHaveLength(10);
  await other.goto('/reglages');
  await expect(other).toHaveURL('/login');
  await otherContext.close();

  // Connexion : le mot de passe ne suffit plus.
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await page.goto('/login');
  await fillLogin(page);
  await expect(page).toHaveURL('/login/verification');
  await page.goto('/');
  await expect(page).toHaveURL('/login');
  await page.goto('/login/verification');
  await page.getByLabel('Code').fill('000000');
  await page.getByRole('button', { name: 'Vérifier' }).click();
  await expect(page.getByText('Code incorrect.')).toBeVisible();
  // Code de la fenêtre suivante (tolérance d'un pas) : celui de l'activation ne peut pas être rejoué.
  await page.getByLabel('Code').fill(hotp(secret, counterAt(new Date()) + 1));
  await page.getByRole('button', { name: 'Vérifier' }).click();
  await expect(page).toHaveURL('/');

  // Code de secours, une seule fois.
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await page.goto('/login');
  await fillLogin(page);
  await page.getByLabel('Code').fill(recovery[0]!);
  await page.getByRole('button', { name: 'Vérifier' }).click();
  await expect(page).toHaveURL('/');

  // Clé d'accès : authentificateur virtuel de Chromium (empreinte simulée).
  const cdp = await context.newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  await page.goto('/reglages/securite');
  await page.getByLabel('Nom (pour la reconnaître)').fill('Ordinateur de test');
  await page.locator('#pw-key').fill(PASSWORD);
  await page.getByRole('button', { name: 'Ajouter une clé d’accès' }).click();
  await expect(page.getByText('Clé « Ordinateur de test » ajoutée.')).toBeVisible();
  await expect(page.locator('.keys li')).toContainText('jamais utilisée');

  // Connexion sans mot de passe ni code.
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await page.goto('/login');
  await page.getByRole('button', { name: 'Se connecter avec une clé d’accès' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/reglages/securite');
  await expect(page.locator('.keys li')).toContainText('utilisée le');

  // Remise à l'état initial pour les tests suivants (connexion par mot de passe seul).
  await page.getByRole('button', { name: 'Supprimer la clé Ordinateur de test' }).click();
  await expect(page.getByText("Aucune clé d'accès pour l'instant.")).toBeVisible();
  await page.locator('#code-off').fill(recovery[1]!);
  await page.getByRole('button', { name: 'Désactiver' }).click();
  await expect(page.getByText('Double authentification désactivée.')).toBeVisible();
  // Réponses 400 voulues : mauvais mot de passe, mauvais code.
  c.expectClean([/status of 400/]);
});

test('sécurité : changer la phrase de passe et déconnecter les autres sessions', async ({ page, browser }) => {
  const c = watchConsole(page);
  const NEW = 'une autre phrase de passe assez longue';
  // Les tests précédents ont laissé des sessions ouvertes : on part d'une seule session, puis on en ouvre une autre.
  await login(page);
  await page.goto('/reglages/securite');
  await page.getByRole('button', { name: 'Déconnecter les autres sessions' }).click();
  await expect(page.getByText(/Autres sessions fermées|Aucune autre session n’était ouverte/)).toBeVisible();
  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await login(other);
  await page.reload();
  await expect(page.getByText('Une autre session est ouverte')).toBeVisible();

  // Phrase actuelle fausse, puis confirmation différente : refusées.
  await page.getByLabel('Phrase de passe actuelle').fill('mauvaise phrase de passe');
  await page.getByLabel('Nouvelle phrase de passe', { exact: true }).fill(NEW);
  await page.getByLabel('Nouvelle phrase de passe, une deuxième fois').fill(NEW);
  await page.getByRole('button', { name: 'Changer la phrase de passe' }).click();
  await expect(page.getByText('Phrase de passe actuelle incorrecte.')).toBeVisible();
  await page.getByLabel('Phrase de passe actuelle').fill(PASSWORD);
  await page.getByLabel('Nouvelle phrase de passe', { exact: true }).fill(NEW);
  await page.getByLabel('Nouvelle phrase de passe, une deuxième fois').fill(NEW);
  await page.getByRole('button', { name: 'Changer la phrase de passe' }).click();
  await expect(page.getByText('Phrase de passe changée. Autres sessions fermées : 1.')).toBeVisible();
  // L'autre session est fermée, celle-ci reste ouverte.
  await other.goto('/reglages');
  await expect(other).toHaveURL('/login');
  await page.reload();
  await expect(page.getByText('Aucune autre session ouverte')).toBeVisible();

  // L'ancienne phrase ne fonctionne plus ; la nouvelle, si.
  await fillLogin(other);
  await expect(other.getByText('E-mail ou mot de passe incorrect.')).toBeVisible();
  await fillLogin(other, NEW);
  await expect(other).toHaveURL('/');

  // Déconnecter les autres sessions.
  await page.reload();
  await expect(page.getByText('Une autre session est ouverte')).toBeVisible();
  await page.getByRole('button', { name: 'Déconnecter les autres sessions' }).click();
  await expect(page.getByText('Autres sessions fermées : 1.')).toBeVisible();
  await other.goto('/reglages');
  await expect(other).toHaveURL('/login');
  await otherContext.close();

  // Remise à l'état initial pour les tests suivants.
  await page.getByLabel('Phrase de passe actuelle').fill(NEW);
  await page.getByLabel('Nouvelle phrase de passe', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Nouvelle phrase de passe, une deuxième fois').fill(PASSWORD);
  await page.getByRole('button', { name: 'Changer la phrase de passe' }).click();
  await expect(page.getByText('Phrase de passe changée.')).toBeVisible();
  // Réponses 400 voulues : mauvaise phrase de passe.
  c.expectClean([/status of 400/]);
});

test('application installable : manifeste, icônes et service worker', async ({ page, request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Level Up', display: 'standalone', start_url: '/' });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  await login(page);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', /manifest\.webmanifest$/);
  const active = await page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).active));
  expect(active).toBe(true);
  // Sans connexion, une page d'explication plutôt qu'une erreur du navigateur.
  await page.reload(); // la page est désormais contrôlée par le service worker
  await page.context().setOffline(true);
  await page.goto('/parcours').catch(() => {});
  await expect(page.getByRole('heading', { name: 'Pas de connexion' })).toBeVisible();
  await page.context().setOffline(false);
});

test('page introuvable : message en français, sans détail technique', async ({ page }) => {
  await login(page);
  const response = await page.goto('/exercices/n-existe-pas');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
});

test('épreuves : conditions du niveau 1 affichées, épreuve fermée tant qu’elles ne sont pas remplies', async ({ page }) => {
  const c = watchConsole(page);
  await login(page);
  await page.goto('/competences');
  await page.getByRole('link', { name: "Voir l'épreuve du niveau 2" }).click();
  await expect(page.getByRole('heading', { name: 'Épreuves de passage', level: 1 })).toBeVisible();
  const exam = page.getByRole('region', { name: 'Épreuve du niveau 2' });
  await expect(exam).toContainText('1 × Ticket guidé');
  await expect(exam).toContainText('6 × Requêtes SQL');
  await expect(exam).toContainText('Réussite à 80 %');
  await expect(exam).toContainText('Les conditions du niveau 1 ne sont pas encore remplies.');
  await expect(exam.getByRole('button', { name: "Commencer l'épreuve" })).toHaveCount(0);
  // Aucune tentative : la page d'épreuve renvoie à la liste ; un sujet d'épreuve n'est pas un exercice (R10).
  await page.goto('/epreuves/2');
  await expect(page).toHaveURL(/\/epreuves$/);
  const missing = await page.goto('/exercices/les-vieux-diesel');
  expect(missing?.status()).toBe(404);
  // Démarrer quand même (requête forgée) : refusé par le serveur.
  const forged = await page.request.post('/epreuves?/start', { form: { level: '2', confirm: 'on' }, headers: { origin: new URL(page.url()).origin } });
  expect(await forged.text()).toContain('ne sont pas encore remplies');
  c.expectClean([/status of 404/]);
});

test.describe('mobile 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('aucun défilement horizontal, aucune erreur de console', async ({ page }) => {
    const c = watchConsole(page);
    await page.goto('/login');
    const noHorizontalScroll = async (label: string) => {
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(scroll, `défilement horizontal sur ${label}`).toBeLessThanOrEqual(client);
    };
    await noHorizontalScroll('/login');
    await login(page);
    // Petit écran : l'énoncé et la réponse sont deux onglets.
    await page.goto(`/exercices/${SQL}`);
    await expect(page.getByRole('tab', { name: 'Énoncé' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.cm-content')).toBeHidden();
    await page.getByRole('button', { name: 'Écrire ma réponse' }).click();
    await expect(page.getByRole('tab', { name: /Ta réponse/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.cm-content')).toBeVisible();
    for (const path of [
      '/',
      `/exercices/${PHP}`,
      `/exercices/${SQL}`,
      '/reglages',
      '/parcours',
      '/parcours/les-donnees',
      '/parcours/les-donnees/le-rapport-des-amendes',
      '/referentiel',
      '/referentiel/sql/left-join',
      '/revision',
      '/competences',
      '/gym',
      '/sql-du-jour',
      '/atelier',
      '/atelier/des-garde-fous',
      '/reglages/securite',
      '/epreuves',
    ]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await noHorizontalScroll(path);
    }
    c.expectClean();
  });
});

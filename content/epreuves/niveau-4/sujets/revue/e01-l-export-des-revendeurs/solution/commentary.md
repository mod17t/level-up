**L'injection** : `from` arrive de l'URL et se retrouve entre apostrophes dans le SQL ; `' OR '1'='1` suffit.
Le `(int)` sur le revendeur, lui, empêche bien l'injection par ce paramètre. La seule correction fiable est la
requête préparée ; `addslashes` et les listes de caractères interdits se contournent (jeux de caractères,
autres syntaxes).

**Le contrôle d'accès** : l'identité du revendeur se lit dans la session, jamais dans un paramètre que le client
choisit. Des identifiants difficiles à deviner cachent le problème sans le corriger.

**Le CSV ouvert dans un tableur** : une cellule `=HYPERLINK(…)` ou `=cmd|…` devient une formule. Les noms sont saisis
par des tiers : il faut préfixer ces cellules (par une apostrophe, par exemple). Et `fputcsv` entoure de guillemets
les valeurs qui contiennent le séparateur ou un retour à la ligne. `htmlspecialchars` protège du HTML, pas d'un
tableur.

**Les performances** : deux requêtes par commande (un N+1 doublé), et un historique complet chargé en mémoire si
`from` manque. Une jointure, une date obligatoire ou bornée, et une écriture au fil de la lecture règlent les trois.

**Ce qui ne bloque pas** : `SELECT *` ou le nom de la classe se signalent comme suggestions, sans bloquer.
Un bon commentaire décrit le scénario concret, la correction attendue et le test qui la prouvera.

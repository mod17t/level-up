---
title: Les failles du Web
level: 3
kind: conceptual
minutes: 8
summary: Le contrôle d'accès cassé, la XSS, la CSRF et la SSRF ont la même racine que l'injection SQL - une donnée ou une requête à laquelle le serveur fait confiance sans vérifier.
seeAlso: [securite.injection-sql, securite.mots-de-passe, securite.modelisation-menaces]
---
## Le contrôle d'accès cassé

Première place du Top 10 de l'OWASP. `GET /orders/1043` renvoie la commande 1043 à quiconque est connecté :
changer le nombre dans l'URL montre la commande d'un autre (une **IDOR**, référence directe non contrôlée). Chaque
accès à une ressource vérifie que **cet utilisateur** a le droit d'y toucher, côté serveur, à chaque requête. On
répond 404 plutôt que 403 pour ne pas confirmer que la ressource existe.

## La XSS

Une donnée affichée sans échappement devient du code : un nom d'événement `<script>…</script>` s'exécute chez
chaque visiteur, avec ses cookies et ses droits. Protection : **échapper à la sortie, selon le contexte**.

- Dans du HTML : `htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')`, et les attributs entre guillemets.
- Dans du JavaScript : `json_encode` avec `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT`.
- Dans une URL : `rawurlencode`, et vérifier le schéma (`javascript:` n'est pas un lien).

Les moteurs de gabarits (Twig) échappent par défaut ; une **CSP** sans `unsafe-inline` limite les dégâts.

## La CSRF

Un site piégé fait envoyer par le navigateur de la victime une requête vers Scène, **avec ses cookies**. Protection :
un jeton aléatoire lié à la session, présent dans chaque formulaire et vérifié pour toute méthode qui modifie
(`POST`, `PUT`, `PATCH`, `DELETE`), plus `SameSite` sur le cookie et la vérification de l'en-tête `Origin`.

## La SSRF

Le serveur va chercher une URL fournie par l'utilisateur (une image d'affiche, un webhook). L'attaquant donne
`http://169.254.169.254/` ou `http://localhost:6379/` : le serveur interroge **son propre réseau interne**.
Protection : n'autoriser que `https`, résoudre le nom et refuser toute adresse privée, de bouclage ou locale, y
compris les écritures détournées (`http://2130706433/` vaut 127.0.0.1), et ne pas suivre les redirections sans
revérifier.

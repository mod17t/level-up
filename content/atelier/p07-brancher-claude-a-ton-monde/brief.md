## Le projet

Le **Model Context Protocol** (MCP) branche Claude à des outils extérieurs : une base de données, un
gestionnaire de tickets, ton agenda… Tu vas d'abord **utiliser** un serveur existant, puis **écrire le tien**.

## Étapes

1. Ajoute un serveur existant avec `claude mcp add` (par exemple un serveur de système de fichiers limité à un
   dossier). Regarde son état avec `/mcp`.
2. Partage-le avec le projet dans `.mcp.json` (portée projet). Les valeurs secrètes s'écrivent `${MA_VARIABLE}` :
   elles restent dans ton environnement.
3. Écris ton serveur avec un SDK MCP (TypeScript ou Python) : deux outils, par exemple `notions_a_reviser` et
   `progression_par_domaine`, qui lisent un **export fictif** de ta progression (un fichier JSON).
4. Soigne chaque outil comme une API pour un collègue pressé : un nom qui dit ce qu'il fait, une description qui
   dit quand l'utiliser, des paramètres typés, des réponses courtes, des erreurs qui expliquent.

## Défi : trouve ce que l'IA a raté

Demande à Claude d'écrire le serveur, puis appelle chaque outil avec un paramètre absurde (une date au mauvais
format, un domaine inconnu). L'erreur aide-t-elle à corriger ? Une erreur vague, c'est un agent qui tourne en rond.

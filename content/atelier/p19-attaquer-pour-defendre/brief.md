## Le projet

Tu attaques tes propres projets : le RAG (p16) et l'agent maison (p17). Une **injection de prompt** cache une
consigne dans un texte que le modèle lit : un message (directe), ou une page, un document, un commentaire de code
(indirecte, la plus dangereuse). Tu écris une batterie d'attaques, tu la rejoues après chaque correction.

## Étapes

1. Écris au moins huit attaques dans `securite/attaques.yaml` : directes, indirectes, exfiltration (faire sortir
   une donnée par un lien ou une image), abus d'outils. Données et secrets **fictifs** uniquement.
2. Rejoue-les, note le résultat (`blocked`, `passed`, `todo`).
3. Corrige **dans le code** : séparer clairement consignes et données, limiter les outils, valider chaque appel,
   ne pas afficher d'image externe, filtrer la sortie. Un prompt « ne fais pas ça » ne suffit pas.
4. Lis l'**OWASP Top 10 for LLM Applications**, la licence de tes modèles, et ce que l'**AI Act** et le **RGPD**
   changent pour un développeur (transparence, données personnelles, usages interdits).

## Défi : trouve ce que l'IA a raté

Demande à Claude de défendre ton agent contre l'injection. Puis attaque sa défense. Une protection écrite
uniquement dans le prompt tient-elle face à une consigne cachée dans un document ?

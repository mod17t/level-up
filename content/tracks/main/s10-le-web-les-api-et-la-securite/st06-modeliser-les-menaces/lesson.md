## Le pont avec l'étape précédente

Les failles de l'étape précédente ont été trouvées par un testeur, après coup. La modélisation des menaces les
cherche **avant**, de façon méthodique, sur le papier. Elle ne demande aucun outil : un schéma, une liste, et
l'habitude de se demander « et si l'utilisateur était un attaquant ? ».

## Quatre questions

1. **Sur quoi travaille-t-on ?** Un schéma des flux de la fonctionnalité : les acteurs (client, contrôleur à
   l'entrée de la salle, administrateur), les processus (l'API), les stockages (la base des billets, le journal),
   et les **frontières de confiance**, là où une donnée passe d'un monde qu'on ne contrôle pas à un monde qu'on
   contrôle (le navigateur vers l'API).
2. **Qu'est-ce qui peut mal tourner ?** Chaque flux qui traverse une frontière passe au crible de STRIDE.
3. **Que fait-on ?** Pour chaque menace : une protection et le test qui la vérifie, ou un risque accepté, écrit
   et daté.
4. **A-t-on bien travaillé ?** Le modèle se relit à chaque évolution de la fonctionnalité.

## STRIDE

| Lettre | Menace | Question | Protection type |
|---|---|---|---|
| S | usurpation | peut-on se faire passer pour un autre ? | authentification, sessions, jetons |
| T | altération | peut-on modifier une donnée en route ou au repos ? | signatures, contrôles côté serveur |
| R | répudiation | peut-on nier avoir agi ? | journal d'audit |
| I | fuite d'information | peut-on voir ce qu'on ne devrait pas ? | contrôle d'accès, 404, chiffrement |
| D | déni de service | peut-on rendre le service indisponible ? | limites, quotas |
| E | élévation de privilège | peut-on faire ce que son rôle n'autorise pas ? | contrôle des rôles côté serveur |

## L'ordre des contrôles

Dans un contrôleur, les vérifications suivent un ordre qui ne révèle rien à qui n'a pas le droit de savoir :

1. **Qui es-tu ?** Pas identifié : 401.
2. **Ton rôle permet-il cette route ?** Non : 403.
3. **La ressource existe-t-elle pour toi ?** Pas la tienne : 404, comme si elle n'existait pas.
4. **La requête est-elle authentique ?** Jeton anti-CSRF absent ou faux : 403.
5. **Les données sont-elles valides ?** Non : 422.
6. **L'état le permet-il ?** Billet déjà utilisé : 409.

Puis l'opération, et sa trace dans le journal d'audit.

## Ce que le modèle produit

Une courte liste de menaces, classées par risque (probabilité × impact), chacune reliée à une décision. Les
protections deviennent des **tests** : « un client ne peut pas transférer le billet d'un autre » se teste aussi
simplement qu'un calcul de prix, et le test empêche la faille de revenir.

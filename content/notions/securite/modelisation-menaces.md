---
title: Modéliser les menaces
level: 3
kind: procedural
minutes: 7
summary: Avant de livrer une fonctionnalité, dessiner ses flux de données, chercher méthodiquement ce qui peut mal tourner avec STRIDE, et décider pour chaque menace d'une protection, d'un test ou d'un risque accepté.
seeAlso: [securite.failles-web]
---
## Quatre questions

1. **Sur quoi travaille-t-on ?** Un schéma des flux : acteurs, processus, stockages, et les **frontières de
   confiance** (navigateur / serveur, serveur / prestataire de paiement).
2. **Qu'est-ce qui peut mal tourner ?** Chaque flux qui traverse une frontière passe au crible de STRIDE.
3. **Que fait-on ?** Pour chaque menace : une protection, un test qui la vérifie, ou un risque accepté et écrit.
4. **A-t-on fait du bon travail ?** On relit le modèle à chaque évolution de la fonctionnalité.

## STRIDE

| Menace | Propriété violée | Exemple sur Scène |
|---|---|---|
| **S**poofing (usurpation) | authentification | se faire passer pour un autre client |
| **T**ampering (altération) | intégrité | modifier le prix dans le formulaire |
| **R**epudiation (répudiation) | traçabilité | « je n'ai jamais transféré ce billet » |
| **I**nformation disclosure (fuite) | confidentialité | voir les billets d'un autre |
| **D**enial of service (déni) | disponibilité | réserver toutes les places sans payer |
| **E**levation of privilege | autorisation | un client qui accède à l'administration |

## Le résultat

Une liste courte de menaces classées par risque (probabilité × impact), chacune liée à une décision. Les
protections deviennent des tests : « un client ne peut pas lire la commande d'un autre » est un test aussi
concret qu'un calcul de prix.

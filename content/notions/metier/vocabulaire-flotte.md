---
title: Le vocabulaire de la flotte
level: 1
kind: conceptual
minutes: 3
summary: "Parc, véhicule, conducteur attitré, kilométrage, entretien, amende désignée : les mots du gestionnaire de parc."
seeAlso: [sql.select-where]
---
## Le gestionnaire de parc

Une entreprise possède ou loue des dizaines, parfois des milliers de véhicules : c'est son **parc** (ou sa
**flotte**). Le **gestionnaire de parc** en est responsable : il sait où est chaque véhicule, qui le conduit, ce
qu'il coûte et quand il doit passer à l'atelier.

## Les mots qui reviennent dans les tickets

| Mot | Ce que ça veut dire |
|---|---|
| **Véhicule** | Identifié par son **immatriculation** (`AB-123-CD`), pas par son modèle : dix véhicules peuvent être des « Clio ». |
| **Statut** | `active` (en service), `maintenance` (immobilisé à l'atelier), `sold` (vendu, gardé pour l'historique). |
| **Conducteur attitré** | Le salarié à qui le véhicule est confié. Un véhicule de pool n'en a pas : il est partagé. |
| **Kilométrage** | Relevé au compteur. Il déclenche l'**entretien** (révision tous les 30 000 km, par exemple) et sert à contrôler le contrat. |
| **Contrat LLD** | Location longue durée : un loyer mensuel pour une durée et un kilométrage maximum. Dépasser coûte cher. |
| **Amende désignée** | L'entreprise désigne le conducteur responsable ; l'avis est réémis à son nom. |

## Pourquoi c'est important pour toi

Un ticket écrit par le métier utilise ces mots sans les définir. « Les véhicules actifs » exclut ceux qui sont
vendus **et** ceux qui sont à l'atelier : si tu as un doute, demande, ne devine pas. Un véhicule vendu reste en base
(on ne supprime jamais l'historique) : oublier le filtre sur le statut est l'erreur la plus fréquente.

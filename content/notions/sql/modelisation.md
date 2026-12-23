---
title: Modéliser une base
level: 3
kind: conceptual
minutes: 6
summary: Une table par notion, une ligne par fait, chaque fait à un seul endroit - les formes normales, les clés étrangères, la table d'association, et les dénormalisations décidées en connaissance de cause.
seeAlso: [sql.inner-join, sql.index]
---
## Un fait, un endroit

Si le nom de l'agence est recopié dans chaque véhicule, le jour où l'agence change de nom il faut modifier
cent lignes, et un oubli crée une incohérence. On range l'agence dans sa table, et le véhicule pointe vers elle
par une **clé étrangère** (`agency_id`).

Les **formes normales** formalisent cette idée :

- **1re** : une valeur par case (pas de liste « 3,7,12 » dans une colonne) ;
- **2e** : chaque colonne dépend de toute la clé (dans une table à clé composée) ;
- **3e** : aucune colonne ne dépend d'une autre colonne non clé (le nom de l'agence dépend de `agency_id`, pas du
  véhicule).

## Les relations

- **un à plusieurs** : la clé étrangère va du côté « plusieurs » (`vehicles.agency_id`) ;
- **plusieurs à plusieurs** : une table d'association (`vehicle_drivers(vehicle_id, driver_id, since, until)`),
  qui peut porter ses propres colonnes ;
- **historique** : une ligne par période, avec un début et une fin, plutôt qu'une colonne écrasée.

## Contraintes et types

`NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK` : la base refuse les données incohérentes, quel que soit le code qui
écrit (MySQL n'applique `CHECK` que depuis la 8.0.16 : en 5.7, il l'accepte puis l'ignore). L'argent en `DECIMAL` (ou en centimes entiers), jamais en `FLOAT`. Les dates en `DATE`/`DATETIME`, pas en
texte.

## Dénormaliser, parfois

Un total recopié (le kilométrage courant d'un véhicule) accélère la lecture, au prix d'une règle à tenir à
chaque écriture. C'est une décision mesurée et documentée, pas un raccourci.

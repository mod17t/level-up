---
title: L'isolation et les verrous
level: 3
kind: conceptual
minutes: 7
summary: Deux transactions simultanées peuvent se gêner - lecture sale, lecture non répétable, ligne fantôme, mise à jour perdue ; les niveaux d'isolation et les verrous choisissent lesquelles on tolère.
seeAlso: [sql.transactions]
---
## Les anomalies

| Anomalie | Ce qui arrive |
|---|---|
| lecture sale | on lit une modification pas encore validée, qui sera peut-être annulée |
| lecture non répétable | relire la même ligne donne une autre valeur |
| ligne fantôme | relancer la même recherche fait apparaître de nouvelles lignes |
| mise à jour perdue | deux transactions lisent, calculent, écrivent : la seconde écrase la première |

## Les niveaux

`READ UNCOMMITTED` < `READ COMMITTED` < `REPEATABLE READ` (défaut d'InnoDB) < `SERIALIZABLE`. Plus le niveau
est élevé, moins d'anomalies, plus d'attente et de blocages. En `REPEATABLE READ`, InnoDB lit une **photo**
cohérente, prise à la première lecture de la transaction (pas à `START TRANSACTION`) : les lectures sont stables, mais la photo ne protège pas contre la
mise à jour perdue.

## Lectures et verrous dans InnoDB

Un `SELECT` ordinaire lit sa photo grâce au **MVCC** (InnoDB garde les anciennes versions des lignes) : il ne pose
aucun verrou et n'attend personne. Une lecture verrouillante (`SELECT … FOR UPDATE`, `UPDATE`, `DELETE`) lit la
dernière version validée et, en `REPEATABLE READ`, verrouille aussi les **intervalles** de l'index parcourus
(*gap locks*, *next-key locks*) : aucune insertion n'est possible dans la plage lue. Deux transactions qui
verrouillent la même ligne absente, puis l'insèrent, s'interbloquent : mieux vaut insérer et laisser un index
unique refuser le doublon.

## Se protéger de la mise à jour perdue

- **Verrou pessimiste** : `SELECT … FOR UPDATE` verrouille la ligne jusqu'à la fin de la transaction ; l'autre
  attend. Simple, mais attention aux interblocages (deadlocks) : toujours verrouiller dans le même ordre.
- **Verrou optimiste** : une colonne `version`. On écrit `UPDATE … SET …, version = version + 1 WHERE id = ? AND
  version = ?` ; si aucune ligne n'est touchée, quelqu'un est passé avant : on recharge et on réessaie, ou on
  prévient l'utilisateur.
- **Une écriture atomique** quand c'est possible : `UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0`.

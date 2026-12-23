## Le pont avec l'étape précédente

Une transaction garantit tout ou rien pour **une** opération. Mais pendant qu'elle travaille, d'autres
travaillent aussi sur les mêmes lignes. L'isolation (le **I** d'ACID) dit ce que chacune voit des autres.

## Les quatre anomalies

| Anomalie | Exemple FlottO |
|---|---|
| lecture sale | le rapport compte un plein qu'une autre transaction va annuler |
| lecture non répétable | le relevé lu deux fois dans la même transaction a changé entre-temps |
| ligne fantôme | la seconde recherche « véhicules disponibles » en trouve un de plus |
| mise à jour perdue | deux agents lisent 48 200 km, l'un écrit 48 350, l'autre 48 260 : le premier relevé disparaît |

## Les niveaux

`READ UNCOMMITTED` laisse tout passer ; `READ COMMITTED` empêche la lecture sale ; `REPEATABLE READ`, le défaut
d'InnoDB, donne à chaque transaction une **photo** stable ; `SERIALIZABLE` fait comme si les transactions
passaient l'une après l'autre, au prix d'attentes.

Le piège : la photo rend les lectures stables, elle n'empêche pas d'écrire une valeur calculée sur une photo
périmée. Et deux écrans qui chargent un formulaire puis l'envoient trente secondes plus tard ne sont même pas
dans la même transaction.

## Lire sans bloquer, verrouiller une plage

Pour donner à chacun sa photo, InnoDB garde les anciennes versions des lignes modifiées tant qu'une transaction
peut encore en avoir besoin : c'est le **MVCC** (contrôle de concurrence multiversion). Un `SELECT` ordinaire lit
la photo de sa transaction sans poser de verrou (sauf en `SERIALIZABLE`) : un lecteur n'attend pas un écrivain, et un écrivain n'attend pas
un lecteur.

Une lecture **verrouillante** (`SELECT … FOR UPDATE`, mais aussi `UPDATE` et `DELETE`) lit au contraire la
dernière version validée, et pose des verrous. En `REPEATABLE READ`, pour empêcher les lignes fantômes, InnoDB ne
verrouille pas seulement les lignes trouvées : il verrouille aussi les **intervalles** de l'index qu'il a parcourus
(verrou d'intervalle, *gap lock* ; une ligne et l'intervalle qui la précède forment un verrou de prochaine clé,
*next-key lock*). Personne ne peut plus insérer dans la plage lue avant le `commit`.

Conséquence surprenante : on peut verrouiller une ligne **qui n'existe pas**. Avec un index unique sur
`(vehicle_id, day)`, deux transactions A et B font en même temps :

```sql
SELECT * FROM bookings WHERE vehicle_id = 7 AND day = '2027-03-01' FOR UPDATE;  -- aucune ligne : chacune verrouille l'intervalle
INSERT INTO bookings (vehicle_id, day) VALUES (7, '2027-03-01');                -- A attend B, B attend A
```

Deux verrous d'intervalle ne se gênent pas entre eux, mais chacun bloque l'insertion de l'autre : c'est un
**interblocage**, et MySQL annule l'une des deux transactions (erreur 1213). « Vérifier puis insérer » est donc
fragile ; il vaut mieux insérer directement et laisser l'index unique refuser le doublon (erreur 1062).

## Trois remèdes

1. **Verrou pessimiste** : `SELECT … FOR UPDATE` dans la transaction. L'autre attend le `commit`. Bien pour des
   transactions courtes ; verrouiller toujours dans le même ordre pour éviter les interblocages.
2. **Verrou optimiste** : une colonne `version`, lue avec la ligne. L'écriture vérifie et incrémente en **une
   seule** instruction :

   ```sql
   UPDATE vehicles SET odometer = ?, version = version + 1 WHERE id = ? AND version = ?
   ```

   Zéro ligne touchée : quelqu'un est passé avant. On recharge et on réessaie, ou on prévient.
3. **Écriture atomique** : quand le calcul tient dans le SQL, `SET odometer = GREATEST(odometer, ?)` ne lit rien
   avant d'écrire.

Le verrou optimiste est le seul qui fonctionne entre deux requêtes HTTP : il voyage avec le formulaire.

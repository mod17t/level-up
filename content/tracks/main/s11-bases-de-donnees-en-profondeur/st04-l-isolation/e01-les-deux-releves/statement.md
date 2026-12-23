## Exemple commenté : les deux relevés

Le véhicule 42 : `odometer = 48200`, `status = 'disponible'`, `version = 12`.

| Instant | Camille | Sacha |
|---|---|---|
| 10:00:00 | ouvre le formulaire (lit 48 200, version 12) | |
| 10:00:04 | | ouvre le formulaire (lit 48 200, version 12) |
| 10:00:20 | envoie 48 350, statut `atelier` | |
| 10:00:31 | | envoie 48 260, statut `disponible` |

Sans protection, l'écriture de Sacha écrase celle de Camille : le véhicule repart sur la route au lieu d'aller à
l'atelier.

Avec une colonne `version`, chaque envoi porte la version lue :

```sql
-- Camille, 10:00:20
UPDATE vehicles SET odometer = 48350, status = 'atelier', version = version + 1
WHERE id = 42 AND version = 12;      -- 1 ligne touchée, version passe à 13

-- Sacha, 10:00:31
UPDATE vehicles SET odometer = 48260, status = 'disponible', version = version + 1
WHERE id = 42 AND version = 12;      -- 0 ligne touchée : conflit
```

L'application lit le nombre de lignes touchées, voit 0, et affiche à Sacha : « Ce véhicule a été modifié
entre-temps. » avec les nouvelles valeurs.

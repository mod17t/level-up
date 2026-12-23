## Le prochain pic

Vigie relève la charge d'un serveur toutes les minutes. Pour chaque relevé, l'équipe veut savoir **dans combien
de minutes** la charge sera **strictement plus haute**.

- `jours_avant_pic(charges)` reçoit la liste des charges (entiers), dans l'ordre des minutes.
- Elle renvoie une liste de même longueur : pour chaque minute `i`, le plus petit `d > 0` tel que
  `charges[i + d] > charges[i]`, ou `0` si aucune minute suivante n'est plus haute.
- Jusqu'à 200 000 relevés. La liste reçue ne doit pas être modifiée.

```python
jours_avant_pic([30, 40, 35, 32, 50, 20])   # [1, 3, 2, 1, 0, 0]
jours_avant_pic([5, 5, 5])                  # [0, 0, 0] : « plus haute » est strict
```

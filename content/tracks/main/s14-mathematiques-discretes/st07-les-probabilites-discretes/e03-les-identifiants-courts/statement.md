## Ticket VOL-1163 · Les identifiants courts

Chaque colis reçoit un identifiant tiré au hasard, uniformément et indépendamment, parmi `q` valeurs. Écris :

- **`collisions_moyennes(n, q)`** : le nombre moyen de **paires** de colis (parmi `n`) qui ont le même
  identifiant, en `Fraction`.
- **`probabilite_collision(n, q)`** : la probabilité exacte, en `Fraction`, qu'au moins deux des `n` colis aient le
  même identifiant.
- **`premier_risque(q, seuil)`** : le plus petit nombre de colis `n` pour lequel cette probabilité atteint `seuil`
  (un nombre strictement entre 0 et 1). Ici, un calcul en flottants suffit.
- **`attente_complete(q)`** : le nombre moyen de colis à étiqueter avant d'avoir vu les `q` identifiants au moins
  une fois, en `Fraction`.

```python
collisions_moyennes(10, 100)        # Fraction(9, 20) : 45 paires, chacune avec une chance sur 100
probabilite_collision(2, 6)         # Fraction(1, 6)
premier_risque(365, 0.5)            # 23
attente_complete(3)                 # Fraction(11, 2)
```

Les identifiants actuels ont 32 bits (`q = 2**32`) : `premier_risque` doit répondre pour cette taille. Les
fonctions exactes reçoivent des `n` de quelques centaines au plus, et `attente_complete` des `q` jusqu'à mille.

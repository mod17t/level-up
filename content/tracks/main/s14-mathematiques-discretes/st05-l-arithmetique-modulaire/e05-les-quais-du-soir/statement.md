## Ticket VOL-1145 · Les quais du soir

À l'étape 4, l'exemple comptait exactement les répartitions sur des quais bornés. Le service sécurité et le service
logistique reviennent avec les tailles réelles, et les nombres deviennent gigantesques : renvoie-les **modulo
`P = 1_000_000_007`** (un nombre premier).

- **`codes_valides(n, A, m)`** : le nombre de codes de longueur `n` sur un alphabet de `A` symboles qui
  contiennent **chacun** des `m` symboles obligatoires (fixés parmi les `A`) au moins une fois. `0 <= m <= A`.
- **`rangements(n, k, c)`** : le nombre de façons de répartir `n` colis **identiques** sur `k` quais **distincts**
  (`k >= 1`), avec au plus `c` colis par quai.

```python
codes_valides(3, 2, 2)      # 6 : aab, aba, abb, baa, bab, bba
codes_valides(4, 10, 0)     # 10000
rangements(6, 3, 10)        # 28
rangements(6, 3, 2)         # 1 : (2, 2, 2)
rangements(7, 3, 2)         # 0
```

Les tailles : `n` jusqu'à 10¹⁸ pour les codes, `A` et `m` jusqu'à 10⁵ ; pour les quais, `n`, `k` et `c` jusqu'à
10⁵. Énumérer, ou remplir un tableau de `n × k` cases, est hors de question.

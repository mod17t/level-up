## Ticket VOL-1144 · Le chiffrement jouet

Avant l'audit de sécurité, l'équipe veut un RSA **miniature** pour comprendre le principe. Il est fait pour être
cassé : il ne protège rien. Les messages sont des entiers `m` avec `0 <= m < n`. Écris :

- **`cle_rsa(p, q, e)`** : pour deux nombres premiers distincts `p` et `q`, renvoie `(n, d)` avec `n = p·q` et
  `d` l'inverse de `e` modulo `(p - 1)(q - 1)`, entre `0` et `(p - 1)(q - 1) - 1`. Lève `ValueError` si `e` n'a pas
  d'inverse.
- **`chiffrer(m, e, n)`** et **`dechiffrer(c, d, n)`** : `mᵉ mod n` et `cᵈ mod n`.
- **`casser(n, e)`** : à partir de la seule clé publique, où `n` est le produit de deux premiers distincts et
  `n <= 10¹²`, retrouve `d` (même convention que `cle_rsa`).

```python
n, d = cle_rsa(61, 53, 17)      # (3233, 2753)
c = chiffrer(65, 17, n)         # 2790
dechiffrer(c, d, n)             # 65
casser(3233, 17)                # 2753
cle_rsa(61, 53, 6)              # ValueError : 6 et 3120 ne sont pas premiers entre eux
```

Ici, `pow` à trois arguments est autorisé.

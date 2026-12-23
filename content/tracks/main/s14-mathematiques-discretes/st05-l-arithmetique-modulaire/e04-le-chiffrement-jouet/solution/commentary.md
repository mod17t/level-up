- **La clé** : φ = (p − 1)(q − 1), puis l'inverse de e modulo φ par Euclide étendu. S'il n'existe pas
  (pgcd(e, φ) ≠ 1), aucune clé privée ne déchiffrerait : on lève `ValueError`.
- **Chiffrer et déchiffrer** sont deux exponentiations rapides. Elles se défont l'une l'autre car
  `e·d ≡ 1 (mod φ)` et, par Fermat appliqué modulo p et modulo q, `m^(1 + kφ) ≡ m (mod n)`.
- **Casser** : la seule chose secrète est la factorisation. Le plus petit facteur premier de n est au plus √n,
  soit au plus 10⁶ essais pour n ≤ 10¹² ; une fois p trouvé, q = n // p, et on refait le calcul de la clé.
- Ne tester que 2 puis les impairs divise le travail par deux. `isqrt` évite les erreurs d'arrondi d'un
  `int(n ** 0.5)` sur les grands nombres.
- Pour un n de 600 chiffres, √n a 300 chiffres : même à un milliard d'essais par seconde, il faudrait de l'ordre
  de 10²⁹¹ secondes. Les meilleurs algorithmes connus sont bien plus rapides, mais restent hors de portée.

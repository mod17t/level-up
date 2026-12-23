- Une paire inversée a ses deux colis à gauche, ses deux colis à droite, ou un de chaque côté. Les deux appels
  récursifs comptent les deux premiers cas ; la fusion compte le troisième.
- Pendant la fusion, quand `droite[j]` passe devant `gauche[i]`, il passe aussi devant `gauche[i+1:]`, tous plus
  grands puisque la moitié gauche est triée : `len(gauche) - i` paires d'un coup.
- `<=` (et non `<`) fait sortir d'abord l'élément de gauche à égalité : deux codes égaux ne sont jamais comptés.
- Coût : T(n) = 2T(n/2) + O(n), soit O(n log n) ; profondeur de récursion log₂ n (15 pour 30 000 colis).
- `list(codes)` et les tranches travaillent sur des copies : la liste reçue reste intacte.

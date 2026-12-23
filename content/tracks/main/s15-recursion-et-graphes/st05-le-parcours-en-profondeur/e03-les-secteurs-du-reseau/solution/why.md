Une enfilade de 10 000 carrefours demanderait 10 000 appels imbriqués, bien au-delà de la limite de récursion de
Python. La pile explicite fait le même parcours en profondeur, mais elle vit dans une liste ordinaire, qui peut
grandir autant que la mémoire le permet.

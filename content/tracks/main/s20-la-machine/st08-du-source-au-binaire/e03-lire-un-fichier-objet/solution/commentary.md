- **Tout se calcule depuis trois nombres.** Le code commence à 7, les symboles à 7 + C, les relocations à 7 + C + 10 × S. Ces
  positions sont calculées une seule fois, dans `module_ouvrir`, et rangées dans la struct.
- **L'ordre protège la lecture.** On ne lit pas la signature avant de savoir que 4 octets existent, ni les tables avant de
  savoir qu'elles sont là. Une fois la taille **exacte** vérifiée, les boucles sur les tables ne peuvent plus sortir du
  fichier : c'est la trame mensongère de l'étape 4.
- **Le calcul se fait en `size_t`.** 255 symboles occupent 2 550 octets : rangée dans un `uint8_t`, cette taille perdrait son
  début, et un fichier coupé passerait pour complet.
- **Le nom.** On copie 8 octets, puis on pose le neuvième. `strcpy` depuis le fichier continuerait de lire au-delà d'un nom de
  8 caractères, jusqu'à tomber sur un zéro par hasard.
- **`<=` ou `<` ?** Un symbole peut nommer la fin du code, par exemple « la suite de la table » : sa valeur va jusqu'à C. Une
  relocation doit corriger un octet qui existe : sa position s'arrête à C − 1.
- Un module ouvert avec succès est digne de confiance : la suite de la chaîne n'a plus rien à vérifier. On contrôle une fois, à
  l'entrée. Les vrais éditeurs de liens et chargeurs font de même, car un ELF mal formé peut servir à une attaque.

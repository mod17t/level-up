- Tous les champs sont `private final` et le constructeur vérifie tout avant d'affecter : aucune plaquette
  invalide ne peut exister.
- Un `Set<String>` des identifiants rend la vérification des doublons immédiate, au lieu de parcourir la liste
  à chaque ajout. Les deux structures sont modifiées ensemble, au même endroit : c'est un invariant interne
  de la classe.
- `puces()` renvoie `List.copyOf(puces)` : une copie non modifiable. Renvoyer `puces` laisserait l'appelant
  ajouter sans contrôle ; renvoyer `new ArrayList<>(puces)` protégerait la plaquette, mais laisserait croire à
  l'appelant qu'il peut modifier la liste. `Collections.unmodifiableList(puces)` protège aussi, mais c'est une
  **vue** : elle reflète les ajouts suivants.
- `puce.categorie() == categorie` : les constantes d'un enum sont uniques, `==` est la bonne comparaison.

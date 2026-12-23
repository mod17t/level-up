## Ticket SIL-1654 · Les tris à la carte

Chaque commercial veut trier les puces à sa façon : « fréquence décroissante, puis identifiant », « efficacité
décroissante, puis consommation »… Écris `Tris` (le record `Puce` et l'enum `Categorie` sont fournis) :

- `comparateur(description)` construit un `Comparator<Puce>` à partir d'une liste de clés de tri, de la plus
  importante à la moins importante. Chaque clé est un nom, suivi éventuellement d'une espace et d'un sens :
  `"frequence desc"`, `"id"`, `"consommation asc"`. Les noms sont `id`, `frequence`, `consommation` et
  `efficacite` ; les sens, `asc` (croissant, par défaut) et `desc` (décroissant). Les espaces autour d'une clé
  sont tolérés.
- Une description vide lève `IllegalArgumentException` (`aucune clé de tri`), un nom inconnu aussi
  (`clé de tri inconnue : <nom>`), et un sens inconnu (`sens inconnu : <sens>`). L'erreur est signalée
  dès la construction du comparateur, pas au moment de trier.
- `trier(puces, description)` renvoie une **nouvelle** liste triée, sans modifier celle reçue.

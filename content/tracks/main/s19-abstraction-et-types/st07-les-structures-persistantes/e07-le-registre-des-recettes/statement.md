## Ticket SIL-1700 · Le registre des recettes

Quand un client conteste un tri, il faut retrouver la règle en vigueur ce jour-là. L'outil actuel recopie toutes
les recettes à chaque changement, et la mémoire du serveur est pleine en une semaine. Écris `Registre`, qui garde
**toutes** les versions sans rien recopier d'inutile. Une recette est un nom associé à une règle de tri.

### Ce qui est fourni

- `Puce`, `Categorie` et l'interface scellée `Regle` de l'étape 5 (`Constante`, `FrequenceMin`,
  `ConsommationMax`, `DansCategorie`, `Non`, `Et`, `Ou`).
- `Regles.accepte(regle, puce)`, `Regles.texte(regle)` et `Regles.simplifier(regle)`.
- `Dictionnaire<V>`, celui de l'exercice précédent (`vide`, `taille`, `chercher`, `avec`, `sans`, `cles`), avec un
  équilibrage en plus : il reste rapide même si les clés arrivent dans l'ordre alphabétique.
- `Changement`, ce qui distingue une recette entre deux versions :

```java
public sealed interface Changement {
    String nom();
    record Ajout(String nom, Regle regle) implements Changement {}
    record Retrait(String nom, Regle regle) implements Changement {}
    record Modification(String nom, Regle avant, Regle apres) implements Changement {}
}
```

### Écrire

Un registre neuf est à la version 0, qui ne contient aucune recette. Chaque version créée prend le numéro suivant
et devient la version **actuelle**.

1. `version()` renvoie le numéro de la version actuelle.
2. `publier(nom, regle)` simplifie la règle avec `Regles.simplifier`, puis crée une version où la recette `nom` a
   cette règle simplifiée. Si la recette a déjà exactement cette règle dans la version actuelle, aucune version
   n'est créée. Un nom `null` ou fait d'espaces lève `IllegalArgumentException` (`nom vide`), une règle `null`
   aussi (`règle absente`). Le nom est gardé tel quel.
3. `retirer(nom)` crée une version sans cette recette. Si la version actuelle ne la contient pas, elle lève
   `NoSuchElementException` (`recette inconnue : <nom>`).
4. `retablir(version)` crée une version qui a les mêmes recettes que `version`. Elle en crée toujours une, même si
   rien ne change. Les versions écoulées depuis restent lisibles.

`publier`, `retirer` et `retablir` renvoient le numéro de la version actuelle après l'appel. Un appel qui lève une
exception ne crée pas de version.

### Relire

5. `regle(nom, version)` renvoie la règle de la recette à cette version, dans un `Optional`, vide si la recette n'y
   est pas.
6. `noms(version)` renvoie les noms des recettes de cette version, par ordre alphabétique.
7. `accepte(nom, version, puce)` dit si la règle en vigueur à cette version accepte la puce. Si la recette n'y est
   pas, elle lève `NoSuchElementException` (`recette inconnue : <nom>`).
8. `differences(de, a)` renvoie ce qui change quand on passe de la version `de` à la version `a`, trié par nom :
   un `Ajout` pour une recette présente seulement dans `a`, un `Retrait` pour une recette présente seulement dans
   `de` (avec sa règle dans `de`), une `Modification` si les deux règles diffèrent. Une recette identique dans les
   deux versions n'apparaît pas. `de` peut être plus récente que `a`.

Toute méthode qui reçoit un numéro de version lève `IllegalArgumentException` (`version inconnue : <numéro>`) si
cette version n'existe pas ; c'est la première chose vérifiée. Les listes renvoyées refusent toute modification.

### Les volumes

Le registre compte des milliers de recettes et des **dizaines de milliers** de versions, toutes en mémoire. Avant de
coder, écris au-dessus de tes champs l'invariant de représentation : il tient en trois lignes, et il te dira quoi
vérifier dans chaque méthode.

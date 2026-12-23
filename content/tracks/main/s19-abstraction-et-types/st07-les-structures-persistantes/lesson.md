## Ce qui sert des étapes et des saisons précédentes

À l'étape 3, « modifier » une valeur, c'est en construire une autre. Pour un prix ou une recette, c'est parfait. Mais
pour un registre de 10 000 recettes, copier le tout à chaque changement coûte 10 000 cases, à chaque fois. Cette étape
garde l'idée et supprime la copie. Elle reprend deux structures de la saison 8, la liste chaînée et l'arbre binaire de
recherche, en rendant leurs nœuds immuables.

Une structure est **persistante** si toutes ses versions restent lisibles : une modification renvoie une nouvelle
version, l'ancienne ne bouge pas. Le mot n'a rien à voir avec un disque ou une base de données.

## La liste : partager la fin

Une liste est **vide**, ou bien **un élément suivi d'une liste**. C'est un « ou », donc une interface scellée :

```java
public sealed interface Noms {
    record Fin() implements Noms {}
    record Suite(String nom, Noms reste) implements Noms {}
}
```

```java
Noms v1 = new Suite("eco", new Suite("mobile", new Fin()));
Noms v2 = new Suite("serveur", v1);
System.out.println(((Suite) v2).reste() == v1);   // true : v1 est partagée, pas copiée
```

Ajouter en tête crée **un** nœud, que la liste compte deux éléments ou un million. Pour parcourir, on avance de nœud en
nœud ; le motif teste le cas et sort les composants :

```java
static int taille(Noms noms) {
    int n = 0;
    while (noms instanceof Suite(String nom, Noms reste)) {
        n++;
        noms = reste;
    }
    return n;
}
```

Une méthode récursive serait plus courte, mais elle garderait un appel en attente par élément. Sur une très longue liste,
la pile déborde (`StackOverflowError`), comme à la saison 15. Pour une liste, préfère une boucle.

## Modifier plus loin que la tête

Remplaçons `mobile` par `tablette` dans `v2`, c'est-à-dire l'élément de position 2 :

```text
v2 → [serveur] → [eco] → [mobile] ─┐
                                   ├→ (fin)
v3 → [serveur] → [eco] → [tablette]┘
```

Le nœud `eco` pointait vers `mobile`. Il est immuable : il faut un autre nœud `eco`, qui pointe vers `tablette`. Puis un
autre nœud `serveur`, qui pointe vers le nouvel `eco`. Remplacer l'élément de position p crée donc **p + 1** nœuds : lui et
les p qui le précèdent. Tout ce qui **suit** est partagé.

## L'arbre : recopier le chemin

Dans une liste, le chemin jusqu'à un élément peut être très long. Dans un arbre, il est court. Voici un ensemble de noms,
rangé dans un arbre binaire de recherche :

```java
sealed interface Arbre {
    record Vide() implements Arbre {}
    record Noeud(Arbre gauche, String nom, Arbre droite) implements Arbre {}
}

static Arbre ajouter(Arbre arbre, String nom) {
    return switch (arbre) {
        case Vide vide -> new Noeud(vide, nom, vide);
        case Noeud(Arbre g, String n, Arbre d) -> {
            int ordre = nom.compareTo(n);
            if (ordre < 0) yield new Noeud(ajouter(g, nom), n, d);   // d est partagé
            if (ordre > 0) yield new Noeud(g, n, ajouter(d, nom));   // g est partagé
            yield arbre;                                             // déjà là
        }
    };
}
```

```text
    avant            après l'ajout de « r »
      m                  m'
     / \                / \
    d   t              d   t'        d est le même objet dans les deux versions
                          /
                         r'          m', t' et r' sont neufs
```

`yield` donne le résultat d'une branche à accolades. Chaque nœud **visité** est recréé, avec un côté neuf et l'autre repris
tel quel. Chaque nœud **non visité** est partagé.

## Compter les nœuds créés

La hauteur est le nombre de nœuds du plus long chemin depuis la racine. Changer un nœud existant crée au plus **hauteur**
nœuds. Ajouter une clé en crée au plus **hauteur + 1** : le chemin, plus le nœud neuf.

Un arbre équilibré double presque de taille à chaque niveau : 1 nœud, puis 3, 7, 15… Avec 20 niveaux, il contient
2²⁰ − 1 = 1 048 575 nœuds. Pour un million de clés, une vingtaine de nœuds suffisent donc à créer une version.

Deux réserves. Avec des clés ajoutées dans le désordre, l'arbre est un peu plus haut, mais reste peu profond. Avec des clés
ajoutées **dans l'ordre alphabétique**, chaque nœud n'a qu'un côté : l'arbre devient une liste, la hauteur vaut le nombre
de clés. En production, on prend un arbre qui s'équilibre lui-même.

## Retirer une clé

On descend jusqu'au nœud, puis on regarde ses enfants :

- **aucun ou un seul** : l'autre côté (parfois vide) prend sa place ;
- **deux** : on met à sa place la plus petite clé du côté droit, et on la retire du côté droit. Elle est plus grande que tout
  ce qui est à gauche, et plus petite que le reste de la droite : l'ordre est gardé.

Comme pour un ajout, seuls les nœuds visités sont recréés.

## Pourquoi c'est sûr, pourquoi c'est juste

Partager un objet **modifiable** entre deux versions serait le bogue de l'étape 3 : changer l'une changerait l'autre. Ici,
aucun nœud ne change jamais, donc le partage ne se voit pas. Cela vaut aussi pour les **valeurs** rangées dans les nœuds :
une `ArrayList` partagée par deux versions, puis modifiée, trahirait les deux.

L'invariant (« à gauche plus petit, à droite plus grand ») se démontre par récurrence structurelle, et la preuve est
courte : un nœud correct à sa création l'est pour toujours. Il suffit de vérifier les endroits où l'on **construit** un
nœud. Pour `ajouter`, à gauche : le nouveau côté gauche est bien rangé par hypothèse de récurrence, toutes ses clés sont
plus petites que `n` (les anciennes l'étaient, la nouvelle aussi), et le côté droit n'a pas changé.

Quand rien ne change, renvoyer **le même objet** évite de créer un chemin pour rien, et permet un test très rapide : si
`v1 == v2`, les deux versions sont égales, sans rien parcourir.

## Ticket SIL-1701 · Exemple commenté : la liste partagée

Le banc note chaque réglage de fréquence, le plus récent en premier. On veut garder la liste de chaque jour, et
pouvoir partir deux fois de la même liste. Une liste de réglages est vide, ou bien un réglage suivi d'une liste :

```java
public sealed interface Reglages {
    record Aucun() implements Reglages {}
    record Suivi(int mhz, Reglages suite) implements Reglages {}
}
```

```java
Reglages lundi = new Suivi(3000, new Suivi(2900, new Aucun()));
Reglages mardi = new Suivi(3100, lundi);     // on ajoute 3100
Reglages essai = new Suivi(3050, lundi);     // on repart de lundi, sans toucher à mardi
```

```text
mardi → [3100] ─┐
                ├→ lundi → [3000] → [2900] → (aucun)
essai → [3050] ─┘
```

1. `mardi` contient trois réglages : 3100, 3000, 2900. Pourtant, une seule ligne de code l'a créée, avec un seul
   `new Suivi`. Les deux autres nœuds sont ceux de `lundi`.
2. `lundi` n'a pas bougé : on peut encore la lire, elle contient 3000 et 2900. Ajouter en tête n'écrit rien dans
   l'ancienne liste.
3. `mardi` et `essai` ont la même fin. Ce n'est pas une copie égale : c'est le **même objet** en mémoire.
4. Un record ne change jamais. C'est ce qui rend ce partage sans danger : personne ne peut, en travaillant sur
   `essai`, modifier `mardi`.
5. Les flèches vont dans un seul sens. Le nœud 3000 ne sait pas qui pointe vers lui : on peut ajouter autant de
   listes qu'on veut devant lui.

Une structure dont toutes les versions restent lisibles s'appelle une structure **persistante**.

## Exemple commenté : du commentaire au contrat

Voici une méthode telle que l'équipe l'a trouvée :

```java
/** Calcule la moyenne des meilleures puces. */
public static double moyenneDesMeilleures(List<Puce> puces, int n)
```

Essaie de t'en servir sans lire le code. Meilleures en quoi : fréquence, consommation ? Que renvoie-t-elle pour une
liste vide ? Pour `n` plus grand que la liste ? Ta liste sera-t-elle encore dans le même ordre après l'appel ?

La même méthode, avec un contrat :

```java
/**
 * Renvoie la moyenne, en MHz, des n plus hautes fréquences de la liste.                 (1)
 * Si la liste a moins de n puces, la moyenne porte sur toutes ses puces.                (2)
 *
 * Exige : n >= 1, et la liste ne contient pas null.                                     (3)
 * Lève IllegalArgumentException si la liste est vide.                                   (4)
 * Le résultat est juste à 0,001 MHz près.                                               (5)
 * La liste reçue n'est pas modifiée.                                                    (6)
 */
public static double moyenneDesMeilleures(List<Puce> puces, int n)
```

1. « Meilleures » devient « plus hautes fréquences », avec l'unité. Un mot vague cache toujours une décision.
2. Le cas `n` trop grand est **permis**, et sa réponse est fixée. Pour des fréquences 3000, 3400 et 3200, `n` = 2
   donne 3300 (la moyenne de 3400 et 3200), et `n` = 10 donne 3200 (la moyenne des trois).
3. La **précondition** : la part de l'appelant. Pour `n` = 0, rien n'est promis.
4. Une exception **promise** : elle fait partie de ce que la méthode garantit.
5. Ce qui est laissé **libre** : les derniers chiffres après la virgule dépendent de l'ordre des calculs.
6. Un **effet** écarté : l'appelant sait que sa liste reste dans l'ordre où il l'a laissée.

Rien ne dit **comment** la moyenne est calculée : tri, tas ou simple boucle, le contrat reste vrai. Les questions
te font relire chaque ligne.

## Ticket SIL-1721 · La preuve de la réservation

Certains jours, deux réservations du banc se chevauchent. Avant de chercher le coupable ailleurs, l'équipe veut une preuve que
`reserver` préserve l'invariant du planning : la liste `creneaux` est **triée et disjointe**, c'est-à-dire que chaque créneau
finit au plus tard au début de son voisin suivant.

```java
public void reserver(Creneau c) {
    int i = 0;
    while (i < creneaux.size() && creneaux.get(i).fin() <= c.debut()) {
        i++;
    }
    if (i < creneaux.size() && creneaux.get(i).debut() < c.fin()) {
        throw new IllegalStateException("créneau occupé");
    }
    creneaux.add(i, c);          // c est inséré à la position i, les suivants sont décalés
}
```

« Le créneau i » veut dire « le créneau à la position i de la liste avant l'insertion ». Un exemple pour suivre : la liste
contient `[480, 540)` et `[600, 660)`, et l'on réserve c = `[540, 600)`. La boucle passe le premier créneau, car 540 ≤ 540, et
s'arrête à i = 1 ; le créneau 1 commence à 600, qui n'est pas avant la fin de c ; c est inséré entre les deux.

La base de la récurrence (un planning neuf est vide) est déjà faite. Remets dans l'ordre l'**hérédité** pour `reserver` : une
étape ne peut utiliser que ce qui la précède. Sept lignes forment la preuve ; quatre autres sont des étapes fausses, à laisser de
côté.

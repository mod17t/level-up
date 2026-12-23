## Ticket SIL-1713 · Les paires de puces

Un nouveau module porte deux puces, qui doivent tourner à des fréquences proches. Écris `Modules.apparier(puces, ecartMax)`
d'après son contrat. `Puce` et `Categorie` sont celles de la saison 18 ; `Paire` et `Appariement` sont fournis :

```java
public record Paire(Puce a, Puce b) {}
public record Appariement(List<Paire> paires, List<Puce> seules) {}
```

### Le contrat

Deux puces sont **compatibles** si aucune n'est au `REBUT` (d'après `categorie()`) et si l'écart entre leurs fréquences ne
dépasse pas `ecartMax`, borne comprise.

**Exige** : la liste n'est pas `null` et ne contient pas `null`.

**Garantit** :

1. Chaque puce reçue figure à **un seul** endroit du résultat, dans une paire ou parmi les seules, et le résultat ne
   contient aucune autre puce.
2. Les deux puces d'une paire sont compatibles.
3. Deux puces restées seules ne sont **jamais** compatibles entre elles.
4. La liste reçue n'est pas modifiée ; elle peut être non modifiable.
5. Un lot de 200 000 puces est traité en moins de trois secondes.

**Lève** `IllegalArgumentException` :

- `écart invalide : <écart>` si `ecartMax` est négatif (zéro est permis) ;
- `puce en double : <identifiant>` si plusieurs puces ont le même identifiant, même au rebut. S'il y a plusieurs
  identifiants en double, le message nomme l'un d'eux.

**Non précisé** : l'ordre des paires, des deux puces d'une paire et des puces seules ; quelles paires sont formées, et
combien, quand plusieurs réponses respectent le contrat ; si les listes renvoyées sont modifiables ; quelle faute est
signalée quand il y en a deux.

### Un exemple

Pour quatre puces à 3000, 3100, 3200 et 3300 MHz et un écart de 100, ces deux réponses sont permises :

- deux paires, 3000-3100 et 3200-3300, et aucune puce seule ;
- une paire, 3100-3200, et deux puces seules, 3000 et 3300 : leur écart est de 300, elles ne sont pas compatibles.

En revanche, « aucune paire, quatre puces seules » viole la garantie 3. Les tests acceptent toute réponse permise.

## Le pont avec ce que tu connais

À la saison 6, tu as écrit des **invariants** : des règles toujours vraies pour un objet. Un **contrat** est une
règle sur un **appel** : ce qu'il faut fournir à une méthode, et ce qu'on reçoit en échange. Tu en lis tous les
jours sans le savoir : la documentation d'une bibliothèque est une liste de contrats. Tu t'en sers sans jamais
ouvrir le code, et c'est tout l'intérêt.

## Les deux parts d'un contrat

- La **précondition** est ce que l'appelant doit respecter : « le tableau est trié ». C'est **sa** part.
- La **postcondition** est ce que la méthode promet si la précondition est respectée. C'est la part de la méthode.

Exemple réel : `Arrays.binarySearch(tableau, valeur)`, la recherche dichotomique du JDK. Son contrat, résumé :

- exige : le tableau est trié par ordre croissant ;
- renvoie l'indice de la valeur, ou un nombre négatif si elle est absente ; si la valeur figure plusieurs fois,
  rien ne garantit laquelle est trouvée.

```java
Arrays.binarySearch(new int[]{2600, 3000, 3000, 3000, 3200}, 3000);   // 2 : ni le premier, ni le dernier
Arrays.binarySearch(new int[]{3000, 1800, 2900, 2100, 2600}, 3000);   // -6 : « absente », alors qu'elle est en tête
```

Le second appel viole la précondition. La méthode n'a pas de bogue : **hors de la précondition, rien n'est
promis**. Elle peut répondre faux, lever une exception ou ne jamais finir. La faute est chez l'appelant.

## Une exception promise n'est pas une précondition

Deux contrats possibles pour une moyenne :

- « Exige : la liste n'est pas vide. » L'appelant doit vérifier ; pour une liste vide, tout peut arriver.
- « Lève `IllegalArgumentException` si la liste est vide. » La liste vide est **permise**, et sa réponse est
  fixée : c'est une promesse, donc une partie de la postcondition. On peut la tester et s'appuyer dessus.

Les **effets** font aussi partie du contrat. « La liste reçue n'est pas modifiée » est une promesse. Si la phrase
manque, la méthode garde le droit de trier ta liste sans te prévenir.

## Écrire un contrat

Voici un contrat complet, écrit dans le commentaire de la méthode :

```java
/**
 * Renvoie l'indice d'une puce de consommation minimale.
 *
 * Exige : la liste ne contient pas null.
 * Lève IllegalArgumentException si la liste est vide.
 * La liste reçue n'est pas modifiée.
 * Non précisé : quel indice est renvoyé si plusieurs puces ont la consommation minimale.
 */
public static int indicePlusSobre(List<Puce> puces)
```

Relis-le avec quatre questions : que se passe-t-il pour une entrée **vide** ? pour des **égalités** ? pour une
valeur **impossible** ? qu'est-ce qui est **modifié** ? Un contrat qui répond aux quatre se lit à la place du code.

Un contrat dit **quoi**, jamais **comment**. « Parcourt la liste avec une boucle » ou « utilise le champ `meilleur` »
n'aident pas l'appelant, et interdisent de changer le code plus tard. Une promesse de durée (« proportionnelle à la
taille de la liste ») y a sa place, car l'appelant peut l'observer ; l'algorithme, non.

## Ce que le contrat laisse libre

Une réponse **permise** est une réponse que le contrat autorise. Pour trois puces à 900 mW, `indicePlusSobre` peut
renvoyer `0`, `1` ou `2` : trois réponses permises. Aujourd'hui le code renvoie `0` ; demain, une version plus rapide
renverra peut-être `2`, et elle sera juste aussi. Un appelant qui compte sur `0` s'appuie sur un hasard du code.

Laisser un choix libre est utile : la méthode pourra évoluer. Mais il faut l'**écrire**, sinon chacun devine. Un
test suit la même règle : il vérifie ce qui est promis, pas la valeur que le code donne aujourd'hui.

```java
int i = indicePlusSobre(puces);
assertEquals(0, i);                                    // trop exigeant : le contrat ne promet pas 0
assertEquals(900, puces.get(i).consommation());        // juste : la puce désignée est l'une des plus sobres
```

De même, un test n'appelle jamais la méthode hors de sa précondition : il n'y aurait rien à vérifier.

## Plus fort, plus faible, incomparables

On veut remplacer la méthode de contrat A par une autre, de contrat B, sans prévenir les appelants. Pose deux
questions, dans cet ordre :

1. B accepte-t-il **toutes** les entrées que A permettait ? (B n'exige rien de plus.)
2. Pour ces entrées, toute réponse permise par B était-elle déjà permise par A ? (B garantit au moins autant.)

Deux « oui » : B peut remplacer A. On dit que B est **plus fort** que A (ou équivalent, si l'inverse marche aussi),
et que A est **plus faible**. Prenons la liste d'identifiants `[W1, W7, W1]`, où l'on cherche `W1` :

| Contrat | Réponses permises pour `[W1, W7, W1]` |
|---|---|
| U : renvoie **un** indice de `id` | `0` ou `2` |
| P : renvoie le **premier** indice de `id` | `0` |
| D : renvoie le **dernier** indice de `id` | `2` |

- P peut remplacer U : `0` était permis. P est plus fort : il **permet moins de réponses**, donc il promet plus.
- U ne peut pas remplacer P. La preuve tient en un **contre-exemple** : une entrée, et une réponse que U permet et
  que P interdit. Ici, `[W1, W7, W1]` et la réponse `2`.
- P et D sont **incomparables** : `0` est interdit par D, `2` est interdit par P. Aucun ne remplace l'autre.

Un seul contre-exemple suffit à dire non. Pour dire oui, il faut un argument qui vaut pour **toutes** les entrées :
« le premier indice est un indice » en est un.

Deux pièges. Exiger **plus** rend un contrat plus **faible** : des appels hier permis ne le sont plus. Et un contrat
peut exiger moins (c'est mieux) tout en garantissant moins (c'est pire) : il est alors incomparable avec l'ancien.

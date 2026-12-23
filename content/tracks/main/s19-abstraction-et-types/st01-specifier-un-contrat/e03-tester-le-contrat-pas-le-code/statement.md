## Ticket SIL-1712 · Tester le contrat, pas le code

L'atelier de découpe croyait que `position` renvoyait la première puce trouvée, le service qualité la dernière. L'équipe
a écrit les contrats des deux méthodes de `Recherche`. Le code est juste, mais il n'a aucun test : écris-les dans
`tests/silice/RechercheTest.java` (paquetage `silice`).

```java
/**
 * Renvoie l'indice d'une puce de la liste dont l'identifiant est « id », ou -1 s'il n'y en a aucune.
 * Une même puce peut figurer plusieurs fois dans la liste (mesures répétées) : le contrat ne dit pas
 * lequel de ses indices est alors renvoyé.
 *
 * Exige : « id » est en majuscules et sans espace autour, comme les identifiants de Puce.
 * La liste reçue n'est pas modifiée.
 */
public static int position(List<Puce> puces, String id)

/**
 * Renvoie n puces de la liste, toutes différentes, parmi les plus sobres : aucune puce laissée de côté ne
 * consomme strictement moins qu'une puce renvoyée. Le contrat ne dit ni l'ordre des puces renvoyées, ni
 * lesquelles sont choisies à consommation égale.
 *
 * Exige : les puces de la liste ont toutes des identifiants différents.
 * Lève IllegalArgumentException si n est négatif ou dépasse la taille de la liste.
 * La liste reçue n'est pas modifiée.
 */
public static List<Puce> plusSobres(List<Puce> puces, int n)
```

`Puce` et `Categorie` sont celles de la saison 18 : `new Puce("W12-1", 3000, 900)` est une puce à 3000 MHz et 900 mW.

Tes tests sont d'abord exécutés sur la classe juste : ils doivent tous passer. Elle respecte le contrat, mais ses
réponses ne sont pas toujours celles que tu attends : un test qui exige **plus** que le contrat échouera ici, et un test
qui appelle une méthode **hors de sa précondition** aussi. Le message des exceptions n'est pas promis.

Tes tests sont ensuite exécutés sur neuf versions boguées : pour chacune, au moins un de tes tests doit échouer. Cela
fait dix exécutions, de 5 s au plus chacune ; le temps affiché est leur somme.

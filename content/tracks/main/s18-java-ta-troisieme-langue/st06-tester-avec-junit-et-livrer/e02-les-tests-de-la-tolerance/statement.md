## Ticket SIL-1602 · Les tests de la tolérance

La classe `Tolerance` décide si les mesures d'une sonde restent proches de leur cible. Elle est déjà écrite
et juste, mais elle n'a aucun test. Écris-les dans `tests/silice/ToleranceTest.java` (paquetage `silice`).

```java
/**
 * Vrai si l'écart entre la mesure et la cible ne dépasse pas « pourcent » % de la cible.
 * Les bornes sont comprises : 1050 est dans une tolérance de 5 % autour de 1000, 950 aussi.
 * Une cible nulle ou négative, ou un pourcentage négatif, lèvent IllegalArgumentException.
 */
public static boolean dansTolerance(double mesure, double cible, double pourcent)

/**
 * Verdict d'une série de mesures : « conforme » si toutes sont dans la tolérance, « à recalibrer » si une
 * ou deux en sortent, « hors service » à partir de trois. Une série vide lève IllegalArgumentException.
 */
public static String verdict(List<Double> mesures, double cible, double pourcent)
```

Tes tests sont d'abord exécutés sur la classe juste : ils doivent tous passer. Ils sont ensuite exécutés sur
sept versions boguées, chacune avec une erreur différente : pour chacune, au moins un de tes tests doit
échouer. Le rapport te dit quelles versions passent entre les mailles.

Cela fait huit exécutions : chacune dispose de 5 s (plus le démarrage de Java), et le temps de correction
affiché est leur somme. Il peut donc dépasser 5 s sans que rien ne soit trop lent.

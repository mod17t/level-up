Un journal où beaucoup de lignes sont illisibles signale un problème du banc lui-même : une sonde qui dérive,
un fichier tronqué, un capteur débranché. Les lignes lisibles d'un tel journal ne sont plus dignes de
confiance, et trier « ce qui reste » produirait un rapport d'apparence normale, avec un rendement plausible,
qui enverrait peut-être des puces défectueuses chez les clients. Refuser avec une exception **vérifiée** oblige
l'appelant à prévoir ce cas (relancer la mesure, prévenir quelqu'un) au lieu de l'ignorer. Les quelques lignes
abîmées d'un journal sain, elles, sont normales : le tri les écarte et les signale par leur numéro.

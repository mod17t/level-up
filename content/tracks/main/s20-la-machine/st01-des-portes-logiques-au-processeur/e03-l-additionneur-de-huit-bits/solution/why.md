Sans cette retenue, le circuit calculerait a + (b inversé) = a + 255 − b = (a − b) + 255 : un de moins que prévu. Avec 9 et 5, on
obtiendrait 9 + 250 = 259, c'est-à-dire 3 une fois la retenue finale mise de côté, au lieu de 4. L'inversion des bits seule donne
255 − b et non 256 − b : le 1 qui manque se glisse dans la première colonne, là où aucune retenue n'arrivait. Il ne coûte aucune
porte.

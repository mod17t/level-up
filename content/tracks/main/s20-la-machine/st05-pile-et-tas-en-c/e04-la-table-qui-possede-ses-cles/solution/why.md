L'adresse reçue appartient à l'appelant. Il peut réécrire son tampon, le libérer, ou quitter la fonction dont c'était une variable
locale. La table contiendrait alors une clé rangée dans une case qui ne lui correspond plus, comme la clé modifiable de la saison 19, ou une
adresse périmée. L'autre contrat possible serait « l'appelant garde la clé valable et inchangée aussi longtemps que la table » : il
économise une copie, mais chaque appelant doit y penser. Copier coûte un bloc par clé, et rend la table seule responsable de sa mémoire.

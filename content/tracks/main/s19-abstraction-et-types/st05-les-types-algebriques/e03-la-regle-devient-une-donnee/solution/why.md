Les `switch` de `accepte` et de `texte` ne couvrent plus tout le type : la compilation échoue sur chacun d'eux, avec le
fichier et la ligne. On apprend donc avant l'exécution tous les endroits à compléter, sans relire le programme. Avec un
`default`, tout aurait compilé, et la nouvelle règle aurait été évaluée ou affichée de travers jusqu'à ce qu'un client
s'en plaigne.

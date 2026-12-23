- Une chaîne de générateurs fonctionne « en tirant » : c'est le consommateur final qui décide combien de
  valeurs sont produites.
- L'état utile (la dernière charge par robot) reste petit et vit dans le générateur.
- Détecter un passage (avant au-dessus, maintenant en dessous) évite de noyer l'exploitation sous une alerte
  par seconde.
- Une liste construite dans une boucle sur un flux infini ne finit jamais : la paresse n'est pas une
  optimisation ici, c'est la condition pour que le programme marche.

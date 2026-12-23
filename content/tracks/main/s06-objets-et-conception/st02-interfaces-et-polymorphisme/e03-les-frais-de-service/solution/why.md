Avec la nouvelle version, ajouter la borne revient à ajouter une ligne dans FeePolicies::for avec new FixedFee(100) :
aucune nouvelle classe, puisque le calcul « fixe » existe déjà, et aucun autre fichier ne change. Avec l'ancienne
version, il fallait modifier chaque copie de la fonction, dans l'écran de vente et dans l'API partenaires, en
espérant ne pas en oublier une.

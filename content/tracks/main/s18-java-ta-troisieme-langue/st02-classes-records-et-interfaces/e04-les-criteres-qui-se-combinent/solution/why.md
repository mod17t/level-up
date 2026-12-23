`Critere` est une interface avec une seule méthode abstraite : c'est une interface fonctionnelle. Une lambda qui
reçoit une puce et renvoie un booléen fournit exactement cette méthode, et Java l'accepte partout où un `Critere`
est attendu. Les méthodes par défaut, comme `et` ou `non`, viennent en plus, sans rien à écrire.

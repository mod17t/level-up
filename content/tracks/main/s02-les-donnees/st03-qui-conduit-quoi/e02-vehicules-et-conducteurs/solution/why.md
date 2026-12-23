La jointure produit un couple par correspondance : un conducteur relié à deux véhicules donne deux couples, donc
deux lignes. Ici c'est voulu, puisque la liste est **par véhicule** : chaque ligne est un véhicule, le nom du
conducteur n'est qu'une information affichée. Ce serait un problème si on comptait des conducteurs ou si on
additionnait une valeur portée par le conducteur : il faudrait alors regrouper (`GROUP BY`) ou dédoublonner.

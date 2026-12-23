## Le pont avec l'étape précédente

Le pipeline produit un artefact vérifié. Reste à le mettre en service sans couper, et à pouvoir revenir en
arrière plus vite qu'on ne comprend ce qui ne va pas.

## Construire une fois

L'artefact est construit **une seule fois**, puis déployé tel quel en recette, puis en production. Ce qui change
d'un environnement à l'autre vient des **variables d'environnement** : l'adresse de la base, le niveau de
journal, les clés. Une application qui lit sa configuration au démarrage la **valide** tout de suite (variable
manquante, valeur absurde, mode débogage en production) et refuse de démarrer, plutôt que d'échouer à la
première requête. Et ses messages d'erreur ne contiennent jamais la valeur d'un secret.

## Basculer et revenir

```text
/var/www/flotto/
  releases/20270310-0900-v4.1.0/
  releases/20270314-1030-v4.2.0/
  current -> releases/20270314-1030-v4.2.0
```

1. Copier la nouvelle version dans un nouveau dossier, la préparer (dépendances, cache).
2. Faire pointer `current` vers elle : un changement de lien est atomique, aucune requête ne voit un état
   intermédiaire.
3. Interroger la sonde de santé. Si elle échoue, remettre le lien sur la version précédente.
4. Seulement ensuite, supprimer les plus anciennes versions, en en gardant quelques-unes.

Le retour arrière est un changement de lien : une seconde.

## La base en deux temps

Pendant la bascule, l'ancienne et la nouvelle version tournent ensemble. Pour renommer `km` en `odometer` :

1. **Expansion** : ajouter `odometer`. Rien ne casse : l'ancien code ignore la colonne.
2. Déployer un code qui écrit dans les deux colonnes et lit encore `km` ; recopier les anciennes valeurs.
3. Déployer un code qui lit `odometer`, maintenant complète.
4. Rendre `km` facultative (`NULL`, ou une valeur par défaut), puis déployer un code qui n'utilise plus `km`.
   Sans cela, si `km` est `NOT NULL` sans défaut, chaque `INSERT` du nouveau code échoue : MySQL refuse une
   ligne qui omet une telle colonne (erreur 1364).
5. **Contraction** : supprimer `km`.

À chaque étape, la version précédente fonctionne encore : le retour arrière reste possible.

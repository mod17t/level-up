---
title: Déployer
level: 3
kind: conceptual
minutes: 7
summary: Construire une fois, déployer le même artefact partout, configurer par l'environnement, garder un retour arrière immédiat, et faire évoluer la base en deux temps pour que l'ancienne et la nouvelle version cohabitent.
seeAlso: [devops.integration-continue, devops.observabilite, sql.modelisation]
---
## Construire une fois

L'artefact (une image, une archive) est construit une seule fois par le pipeline, puis déployé tel quel en
recette et en production. Ce qui change d'un environnement à l'autre vient de la **configuration**, lue dans les
variables d'environnement, jamais du code ni de l'image. Les secrets ne sont ni dans le dépôt, ni dans l'image,
ni dans les journaux.

## Basculer et revenir

Un déploiement PHP classique (Deployer, Capistrano) :

1. copier la nouvelle version dans `releases/20270314-1030/` ;
2. installer, préparer le cache ;
3. faire pointer le lien `current` vers ce dossier (opération atomique) ;
4. vérifier la sonde de santé ; en cas d'échec, remettre le lien sur la version précédente.

On garde quelques versions précédentes : le retour arrière est un changement de lien, en une seconde.

Avec plusieurs serveurs, un déploiement **progressif** remplace les instances une à une, ou n'envoie qu'une part
du trafic à la nouvelle version, et s'arrête si les erreurs montent.

## La base en deux temps

Pendant le déploiement, l'ancienne et la nouvelle version tournent ensemble. Renommer une colonne d'un coup casse
l'une des deux. On procède par **expansion puis contraction** :

1. ajouter la nouvelle colonne (l'ancienne reste) ;
2. déployer un code qui écrit dans les deux et lit encore l'ancienne ; recopier les anciennes données ;
3. déployer un code qui lit la nouvelle, maintenant complète ;
4. rendre l'ancienne facultative (`NULL` ou une valeur par défaut), puis déployer un code qui ne l'utilise plus ;
5. supprimer l'ancienne colonne.

Chaque étape peut être annulée sans perte.

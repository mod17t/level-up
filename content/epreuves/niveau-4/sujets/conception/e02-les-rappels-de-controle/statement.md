## Conception · Les rappels de contrôle technique

FlottO veut prévenir chaque gestionnaire de flotte par e-mail **30 jours avant** la date limite du contrôle
technique de chacun de ses véhicules. Tu conçois le module des rappels avant de l'écrire.

Ce que l'on sait :

- environ 2 000 véhicules, une date limite par véhicule ;
- une tâche planifiée lance le module chaque nuit ; il arrive qu'elle soit relancée à la main après une panne, ou
  que deux lancements se chevauchent ;
- les e-mails partent par un prestataire externe, qui échoue parfois ;
- un gestionnaire ne doit jamais recevoir deux fois le même rappel, et aucun rappel ne doit être perdu.

Réponds aux questions : chacune est une décision de conception.

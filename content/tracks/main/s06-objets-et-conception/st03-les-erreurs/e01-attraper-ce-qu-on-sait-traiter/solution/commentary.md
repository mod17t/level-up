- Une **classe d'exception dédiée** permet un `catch` ciblé : le refus de carte est attrapé, rien d'autre.
- Une panne n'est **pas** traitée ici : `Checkout` ne sait pas quoi en faire. L'exception remonte, la commande reste
  en attente et pourra être réessayée ; les logs et l'alerte montreront la panne.
- `markPaid` vient **après** le débit : si le débit échoue, l'état n'a pas bougé.
- `Checkout` décide du métier, pas de l'affichage : le contrôleur traduit `false` en message pour l'utilisateur.

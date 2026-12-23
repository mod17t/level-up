## Ticket SCE-655 · Un canal de notification par classe

> On va ajouter les notifications WhatsApp, et chaque modification de `formater_notification` casse un autre canal.
> Avant le nouveau canal, je veux **une classe par canal** derrière une interface commune. **Rien ne doit changer
> pour les appelants** : les rappels de concert, les annulations et la newsletter appellent toujours
> `formater_notification`.

Le fichier `src/notifications.php` contient l'ancienne fonction et la structure attendue, encore vide :

- l'interface `Channel`, avec `format(string $message, string $to): string` ;
- `SmsChannel`, `EmailChannel` et `PushChannel` : `format` renvoie exactement ce que renvoie
  `formater_notification` pour ce canal, avec le même message et le même destinataire ;
- `Channels::named(string $name): ?Channel` : le canal de ce nom (`'sms'`, `'email'`, `'push'`), ou `null` pour un
  nom inconnu ;
- `formater_notification` garde sa signature et **délègue** à ces classes : elle ne contient plus aucun formatage.

Le comportement actuel est la spécification, y compris ce qui te paraît étrange : les tests cachés comparent ta
version à l'ancienne sur de nombreux messages.

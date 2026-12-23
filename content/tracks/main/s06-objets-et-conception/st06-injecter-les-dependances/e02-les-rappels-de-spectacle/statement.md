## Ticket SCN-151 · Les rappels de spectacle

Complète `ReminderService::sendReminders` (ci-contre). Pour chaque réservation dont le spectacle commence **dans les
48 heures à venir** (strictement après maintenant, et au plus tard dans 48 heures pile), envoie un rappel :

- destinataire : l'e-mail de la réservation ;
- sujet : `Rappel : ` suivi du titre du spectacle ;
- corps : `« Titre » commence le 11/03/2027 à 19h00.` (date au format jour/mois/année, heure au format 19h00).

La méthode renvoie le nombre de rappels envoyés. Les spectacles passés ou plus lointains ne reçoivent rien.

Fournis : l'interface `Clock` (`now(): DateTimeImmutable`), sa version réelle `SystemClock`, l'interface `Mailer`
(`send(string $to, string $subject, string $body): void`) et `Booking`, avec ses propriétés `email`, `showTitle` et
`startsAt` (un `DateTimeImmutable`).

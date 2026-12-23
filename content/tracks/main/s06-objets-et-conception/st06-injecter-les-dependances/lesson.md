## Le pont avec les étapes précédentes

`Checkout` reçoit déjà sa banque par le constructeur, et c'est ce qui a permis de la remplacer par une fausse banque
dans les tests de l'étape 3. `FeeCalculator` reçoit sa table de politiques. Cette étape en fait une méthode :
**l'injection de dépendances**.

## Le problème

```php
final class ReminderService
{
    public function sendReminders(array $bookings): int
    {
        $now = new DateTimeImmutable();   // l'heure système
        $mailer = new SmtpMailer();       // un vrai envoi
        // ...
    }
}
```

Impossible de tester « un spectacle qui commence dans 47 heures » sans attendre le bon moment, et chaque test
enverrait de vrais e-mails.

## Recevoir au lieu de créer

```php
interface Clock
{
    public function now(): DateTimeImmutable;
}

final class ReminderService
{
    public function __construct(
        private readonly Clock $clock,
        private readonly Mailer $mailer,
    ) {}
}
```

La classe dit **de quoi** elle a besoin, pas **lequel**. En production, on lui passe la vraie horloge ; en test, une
horloge figée :

```php
$clock = new class implements Clock {
    public function now(): DateTimeImmutable { return new DateTimeImmutable('2027-03-10 20:00'); }
};
```

Et un faux envoi qui **enregistre** au lieu d'envoyer : le test vérifie exactement quels messages seraient partis.

## Câbler à un seul endroit

Quelque part, les vrais objets sont assemblés :

```php
$reminders = new ReminderService(new SystemClock(), new SmtpMailer($config));
```

Cet endroit est le **seul** qui connaît les classes concrètes. Dans une application Symfony, le conteneur
d'injection fait ce câblage automatiquement à partir des types du constructeur ; c'est exactement la même idée,
automatisée. Sache le faire à la main, et le conteneur n'aura plus de mystère.

## Pas d'excès

On injecte ce qui touche **le monde extérieur** (heure, réseau, base, fichiers, aléatoire) ou ce qui **varie**
(une politique, une règle). Un objet-valeur comme `Price` se crée avec `new` ou `fromCents` sans problème : il n'a
rien à remplacer.

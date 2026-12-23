---
title: Injecter les dépendances
level: 2
kind: procedural
minutes: 5
summary: Recevoir ses collaborateurs par le constructeur plutôt que les créer soi-même, pour pouvoir les remplacer, en test comme en production.
seeAlso: [conception.solid]
---
## Le problème

```php
final class ReminderService
{
    public function due(): array
    {
        $now = new DateTimeImmutable();      // l'heure système : impossible à fixer dans un test
        $mailer = new SmtpMailer();          // un vrai envoi à chaque test
        // ...
    }
}
```

## L'injection par le constructeur

La classe **reçoit** ce dont elle a besoin, sous forme d'interfaces :

```php
final class ReminderService
{
    public function __construct(
        private readonly Clock $clock,
        private readonly Mailer $mailer,
    ) {}
}
```

En production, on lui passe la vraie horloge et le vrai envoi. En test, une horloge figée et un faux envoi qui
enregistre les messages : le test est rapide, déterministe, et vérifie exactement ce qui a été envoyé.

## Câbler à la main

Quelque part, au point d'entrée de l'application, on assemble les objets : `new ReminderService(new SystemClock(),
new SmtpMailer($config))`. Un conteneur d'injection (celui de Symfony, par exemple) ne fait qu'automatiser ce
câblage. Sache le faire à la main d'abord.

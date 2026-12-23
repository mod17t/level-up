## Exemple commenté : tester l'heure qu'il est

```php
final class ReminderService
{
    public function __construct(private readonly Clock $clock, private readonly Mailer $mailer) {}

    /** @param list<Booking> $bookings */
    public function remindTomorrow(array $bookings): int
    {
        $tomorrow = $this->clock->now()->modify('+1 day')->format('Y-m-d');
        $sent = 0;
        foreach ($bookings as $b) {
            if ($b->startsAt->format('Y-m-d') === $tomorrow) {
                $this->mailer->send($b->email, 'Demain : ' . $b->showTitle, 'À demain !');
                $sent++;
            }
        }
        return $sent;
    }
}
```

Et son test :

```php
$clock = new class implements Clock {
    public function now(): DateTimeImmutable { return new DateTimeImmutable('2027-03-10 20:00'); }
};
$mailer = new class implements Mailer {
    public array $sent = [];
    public function send(string $to, string $subject, string $body): void { $this->sent[] = $to; }
};

$service = new ReminderService($clock, $mailer);
$count = $service->remindTomorrow([
    new Booking('ana@exemple.test', 'Ballet', new DateTimeImmutable('2027-03-11 19:00')),
    new Booking('leo@exemple.test', 'Opéra', new DateTimeImmutable('2027-03-15 20:30')),
]);
// $count vaut 1, et $mailer->sent vaut ['ana@exemple.test']
```

Explique les choix de ce code et de son test.

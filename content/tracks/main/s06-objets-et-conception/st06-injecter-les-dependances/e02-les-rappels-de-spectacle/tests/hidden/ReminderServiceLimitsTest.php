<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReminderServiceLimitsTest extends TestCase
{
    /** Horloge figée et faux envoi, créés à l'exécution. */
    private static function service(string $now): array
    {
        $clock = new class ($now) implements Clock {
            public function __construct(private readonly string $now) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->now); }
        };
        $mailer = new class implements Mailer {
            /** @var list<array{string, string, string}> */
            public array $sent = [];
            public function send(string $to, string $subject, string $body): void { $this->sent[] = [$to, $subject, $body]; }
        };
        return [new ReminderService($clock, $mailer), $mailer];
    }

    #[TestDox('Exactement dans 48 heures : rappel envoyé')]
    public function test_48h_pile(): void
    {
        [$service] = self::service('2027-03-10 20:00');
        $this->assertSame(1, $service->sendReminders([new Booking('a@exemple.test', 'Jazz', new DateTimeImmutable('2027-03-12 20:00'))]));
    }

    #[TestDox('48 heures et une minute : pas de rappel')]
    public function test_48h_et_une_minute(): void
    {
        [$service] = self::service('2027-03-10 20:00');
        $this->assertSame(0, $service->sendReminders([new Booking('a@exemple.test', 'Jazz', new DateTimeImmutable('2027-03-12 20:01'))]));
    }

    #[TestDox('Un spectacle qui commence maintenant ou déjà passé : pas de rappel')]
    public function test_passe(): void
    {
        [$service, $mailer] = self::service('2027-03-10 20:00');
        $count = $service->sendReminders([
            new Booking('a@exemple.test', 'Jazz', new DateTimeImmutable('2027-03-10 20:00')),
            new Booking('b@exemple.test', 'Cirque', new DateTimeImmutable('2027-03-09 18:00')),
        ]);
        $this->assertSame(0, $count);
        $this->assertSame([], $mailer->sent);
    }

    #[TestDox('Plusieurs réservations : seules celles des 48 heures reçoivent un rappel, dans l\'ordre')]
    public function test_plusieurs(): void
    {
        [$service, $mailer] = self::service('2027-03-10 08:30');
        $count = $service->sendReminders([
            new Booking('a@exemple.test', 'Jazz', new DateTimeImmutable('2027-03-10 21:05')),
            new Booking('b@exemple.test', 'Cirque', new DateTimeImmutable('2027-03-20 15:00')),
            new Booking('c@exemple.test', 'Théâtre', new DateTimeImmutable('2027-03-12 08:00')),
        ]);
        $this->assertSame(2, $count);
        $this->assertSame(['a@exemple.test', 'c@exemple.test'], array_column($mailer->sent, 0));
        $this->assertSame('« Jazz » commence le 10/03/2027 à 21h05.', $mailer->sent[0][2]);
    }

    #[TestDox('Aucune réservation : aucun envoi')]
    public function test_vide(): void
    {
        [$service] = self::service('2027-03-10 08:30');
        $this->assertSame(0, $service->sendReminders([]));
    }
}

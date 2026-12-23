<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReminderServiceTest extends TestCase
{
    /** Horloge figée et faux envoi, créés à l'exécution. */
    public static function service(string $now): array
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

    #[TestDox('Un spectacle demain soir reçoit un rappel complet')]
    public function test_rappel(): void
    {
        [$service, $mailer] = self::service('2027-03-10 20:00');
        $count = $service->sendReminders([new Booking('ana@exemple.test', 'Ballet', new DateTimeImmutable('2027-03-11 19:00'))]);
        $this->assertSame(1, $count);
        $this->assertSame([['ana@exemple.test', 'Rappel : Ballet', '« Ballet » commence le 11/03/2027 à 19h00.']], $mailer->sent);
    }

    #[TestDox('Un spectacle dans cinq jours ne reçoit rien')]
    public function test_trop_loin(): void
    {
        [$service, $mailer] = self::service('2027-03-10 20:00');
        $this->assertSame(0, $service->sendReminders([new Booking('leo@exemple.test', 'Opéra', new DateTimeImmutable('2027-03-15 20:30'))]));
        $this->assertSame([], $mailer->sent);
    }
}

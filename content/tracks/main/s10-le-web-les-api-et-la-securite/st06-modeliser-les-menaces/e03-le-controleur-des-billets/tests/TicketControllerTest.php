<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TicketControllerTest extends TestCase
{
    /** @return array{TicketController, TicketStore, AuditLog} */
    public static function app(): array
    {
        $store = new TicketStore();
        $store->add(new Ticket(12, 7, 'Rock 2027', 'C12'));
        $store->add(new Ticket(13, 8, 'Rock 2027', 'C13'));
        $csrf = new class implements CsrfTokens {
            public function valid(int $userId, ?string $token): bool { return $token === "jeton-$userId"; }
        };
        $directory = new class implements CustomerDirectory {
            public function exists(int $userId): bool { return in_array($userId, [3, 7, 8, 9], true); }
        };
        $audit = new AuditLog();
        return [new TicketController($store, $csrf, $directory, $audit), $store, $audit];
    }

    #[TestDox('Un client voit son billet')]
    public function test_son_billet(): void
    {
        [$app] = self::app();
        $response = $app->handle(new User(7, 'client'), 'GET', '/tickets/12', [], []);
        $this->assertSame(['id' => 12, 'event' => 'Rock 2027', 'seat' => 'C12', 'owner' => 7, 'used' => false], $response['body']);
    }

    #[TestDox('Un client ne voit pas le billet d\'un autre : 404')]
    public function test_billet_d_un_autre(): void
    {
        [$app] = self::app();
        $this->assertSame([
            'status' => 404,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => 'Ressource introuvable', 'status' => 404],
        ], $app->handle(new User(7, 'client'), 'GET', '/tickets/13', [], []));
    }
}

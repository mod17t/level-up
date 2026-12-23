<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TicketControllerThreatsTest extends TestCase
{
    /** @return array{TicketController, TicketStore, AuditLog} */
    private static function app(): array
    {
        $store = new TicketStore();
        $store->add(new Ticket(12, 7, 'Rock 2027', 'C12'));
        $store->add(new Ticket(13, 8, 'Rock 2027', 'C13'));
        $store->add(new Ticket(14, 7, 'Jazz 2027', 'A1', used: true));
        $store->add(new Ticket(15, 7, 'Opéra 2027', 'B4', transferable: false));
        $store->add(new Ticket(5, 7, 'Jazz 2027', 'A2'));
        $csrf = new class implements CsrfTokens {
            public function valid(int $userId, ?string $token): bool { return $token === "jeton-$userId"; }
        };
        $directory = new class implements CustomerDirectory {
            public function exists(int $userId): bool { return in_array($userId, [3, 7, 8, 9], true); }
        };
        $audit = new AuditLog();
        return [new TicketController($store, $csrf, $directory, $audit), $store, $audit];
    }

    private static function code(TicketController $app, ?User $u, string $method, string $path, array $body = [], array $headers = []): int
    {
        return $app->handle($u, $method, $path, $body, $headers)['status'];
    }

    private static function problem(int $status, string $title, array $extra = []): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => $title, 'status' => $status] + $extra,
        ];
    }

    #[TestDox('Personne de connecté : 401 sur toutes les routes')]
    public function test_401(): void
    {
        [$app] = self::app();
        foreach ([['GET', '/tickets'], ['GET', '/tickets/12'], ['POST', '/tickets/12/transfer'], ['POST', '/tickets/12/scan'], ['GET', '/tickets/999']] as [$m, $p]) {
            $this->assertSame(self::problem(401, 'Authentification requise'), $app->handle(null, $m, $p, [], []), "$m $p");
        }
    }

    #[TestDox('Les chemins et méthodes inconnus : 404')]
    public function test_404_routes(): void
    {
        [$app] = self::app();
        $u = new User(7, 'client');
        foreach ([['DELETE', '/tickets/12'], ['GET', '/tickets/12/transfer'], ['POST', '/tickets'], ['GET', '/tickets/abc'], ['GET', '/tickets/12/'], ['GET', "/tickets/12\n"], ['GET', '/admin']] as [$m, $p]) {
            $this->assertSame(404, self::code($app, $u, $m, $p), "$m $p");
        }
        $this->assertSame(404, self::code($app, null, 'GET', '/admin'));
    }

    #[TestDox('La liste : seulement ses billets, par id croissant')]
    public function test_liste(): void
    {
        [$app] = self::app();
        $this->assertSame(['tickets' => [5, 12, 14, 15]], $app->handle(new User(7, 'client'), 'GET', '/tickets', [], [])['body']);
        $this->assertSame(['tickets' => []], $app->handle(new User(9, 'client'), 'GET', '/tickets', [], [])['body']);
    }

    #[TestDox('I : un administrateur voit tout, un client seulement les siens, un billet inconnu donne la même réponse')]
    public function test_lecture(): void
    {
        [$app] = self::app();
        $this->assertSame(200, self::code($app, new User(1, 'admin'), 'GET', '/tickets/13'));
        $this->assertSame(404, self::code($app, new User(3, 'controleur'), 'GET', '/tickets/13'));
        $this->assertSame(
            $app->handle(new User(7, 'client'), 'GET', '/tickets/13', [], []),
            $app->handle(new User(7, 'client'), 'GET', '/tickets/999', [], []),
        );
    }

    #[TestDox('Transfert réussi : nouveau propriétaire et ligne d\'audit')]
    public function test_transfert(): void
    {
        [$app, $store, $audit] = self::app();
        $response = $app->handle(new User(7, 'client'), 'POST', '/tickets/12/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-7']);
        $this->assertSame([
            'status' => 200,
            'headers' => ['Content-Type' => 'application/json'],
            'body' => ['id' => 12, 'event' => 'Rock 2027', 'seat' => 'C12', 'owner' => 9, 'used' => false],
        ], $response);
        $this->assertSame(9, $store->find(12)->ownerId);
        $this->assertSame(['transfert billet 12 : 7 -> 9 par 7'], $audit->lines());
    }

    #[TestDox('T : transférer le billet d\'un autre est introuvable, même pour un administrateur')]
    public function test_transfert_autre(): void
    {
        [$app, $store, $audit] = self::app();
        $this->assertSame(404, self::code($app, new User(7, 'client'), 'POST', '/tickets/13/transfer', ['to' => 7], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(404, self::code($app, new User(1, 'admin'), 'POST', '/tickets/13/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-1']));
        $this->assertSame(8, $store->find(13)->ownerId);
        $this->assertSame([], $audit->lines());
    }

    #[TestDox('S : sans jeton anti-CSRF valide, 403 et rien ne change')]
    public function test_csrf(): void
    {
        [$app, $store, $audit] = self::app();
        foreach ([[], ['x-csrf-token' => ''], ['x-csrf-token' => 'jeton-8']] as $headers) {
            $this->assertSame(self::problem(403, 'Accès refusé'), $app->handle(new User(7, 'client'), 'POST', '/tickets/12/transfer', ['to' => 9], $headers));
        }
        $this->assertSame(7, $store->find(12)->ownerId);
        $this->assertSame([], $audit->lines());
    }

    #[TestDox('L\'ordre : propriété avant CSRF, CSRF avant validation, validation avant état')]
    public function test_ordre(): void
    {
        [$app] = self::app();
        $client = new User(7, 'client');
        $this->assertSame(404, self::code($app, $client, 'POST', '/tickets/13/transfer', ['to' => 'x'], []));
        $this->assertSame(403, self::code($app, $client, 'POST', '/tickets/14/transfer', ['to' => 'x'], []));
        $this->assertSame(422, self::code($app, $client, 'POST', '/tickets/14/transfer', ['to' => 'x'], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(409, self::code($app, $client, 'POST', '/tickets/14/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-7']));
    }

    #[TestDox('Le destinataire : entier, pas soi-même, existant')]
    public function test_destinataire(): void
    {
        [$app, $store] = self::app();
        foreach ([[], ['to' => '9'], ['to' => 9.0], ['to' => 7], ['to' => 404], ['to' => null], ['to' => [9]]] as $body) {
            $this->assertSame(
                self::problem(422, 'Données invalides', ['errors' => ['to' => 'destinataire invalide']]),
                $app->handle(new User(7, 'client'), 'POST', '/tickets/12/transfer', $body, ['x-csrf-token' => 'jeton-7']),
                json_encode($body),
            );
        }
        $this->assertSame(7, $store->find(12)->ownerId);
    }

    #[TestDox('T : un billet utilisé ou non transférable ne change pas de main')]
    public function test_etat(): void
    {
        [$app, $store, $audit] = self::app();
        $this->assertSame(self::problem(409, 'Conflit'), $app->handle(new User(7, 'client'), 'POST', '/tickets/14/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(409, self::code($app, new User(7, 'client'), 'POST', '/tickets/15/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(7, $store->find(14)->ownerId);
        $this->assertSame([], $audit->lines());
    }

    #[TestDox('E : seul un contrôleur scanne')]
    public function test_scan_role(): void
    {
        [$app, $store] = self::app();
        $this->assertSame(self::problem(403, 'Accès refusé'), $app->handle(new User(7, 'client'), 'POST', '/tickets/13/scan', [], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(403, self::code($app, new User(1, 'admin'), 'POST', '/tickets/13/scan', [], ['x-csrf-token' => 'jeton-1']));
        $this->assertSame(403, self::code($app, new User(7, 'client'), 'POST', '/tickets/999/scan', [], ['x-csrf-token' => 'jeton-7']));
        $this->assertFalse($store->find(13)->used);
    }

    #[TestDox('Le scan : jeton, existence, une seule fois, et sa trace')]
    public function test_scan(): void
    {
        [$app, $store, $audit] = self::app();
        $staff = new User(3, 'controleur');
        $this->assertSame(403, self::code($app, $staff, 'POST', '/tickets/13/scan', [], []));
        $this->assertSame(
            403,
            self::code($app, $staff, 'POST', '/tickets/999/scan', [], []),
            "Sans jeton valide, la réponse ne doit rien apprendre sur les billets : relis l'ordre des contrôles du scan."
        );
        $this->assertSame(404, self::code($app, $staff, 'POST', '/tickets/999/scan', [], ['x-csrf-token' => 'jeton-3']));
        $ok = $app->handle($staff, 'POST', '/tickets/13/scan', [], ['x-csrf-token' => 'jeton-3']);
        $this->assertSame(['id' => 13, 'event' => 'Rock 2027', 'seat' => 'C13', 'owner' => 8, 'used' => true], $ok['body']);
        $this->assertSame(409, self::code($app, $staff, 'POST', '/tickets/13/scan', [], ['x-csrf-token' => 'jeton-3']));
        $this->assertSame(['contrôle billet 13 par 3'], $audit->lines());
        $this->assertTrue($store->find(13)->used);
    }

    #[TestDox('Un billet scanné ne peut plus être transféré ensuite')]
    public function test_scan_puis_transfert(): void
    {
        [$app, , $audit] = self::app();
        $app->handle(new User(3, 'controleur'), 'POST', '/tickets/12/scan', [], ['x-csrf-token' => 'jeton-3']);
        $this->assertSame(409, self::code($app, new User(7, 'client'), 'POST', '/tickets/12/transfer', ['to' => 9], ['x-csrf-token' => 'jeton-7']));
        $this->assertSame(['contrôle billet 12 par 3'], $audit->lines());
    }
}

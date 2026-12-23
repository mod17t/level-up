<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RouterTest extends TestCase
{
    public static function ok(array $body): array
    {
        return ['status' => 200, 'headers' => ['Content-Type' => 'application/json'], 'body' => $body];
    }

    #[TestDox('Une route avec un paramètre')]
    public function test_parametre(): void
    {
        $router = new Router();
        $router->add('GET', '/orders/{id}', fn (array $p) => self::ok(['id' => $p['id']]));
        $this->assertSame(self::ok(['id' => '1043']), $router->dispatch('GET', '/orders/1043'));
    }

    #[TestDox('Un chemin inconnu : 404 au format Problem Details')]
    public function test_404(): void
    {
        $router = new Router();
        $router->add('GET', '/orders/{id}', fn (array $p) => self::ok([]));
        $this->assertSame([
            'status' => 404,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => 'Ressource introuvable', 'status' => 404],
        ], $router->dispatch('GET', '/ordres/1043'));
    }

    #[TestDox('Une méthode non prévue : 405 avec Allow')]
    public function test_405(): void
    {
        $router = new Router();
        $router->add('GET', '/orders/{id}', fn (array $p) => self::ok([]));
        $router->add('DELETE', '/orders/{id}', fn (array $p) => self::ok([]));
        $response = $router->dispatch('PUT', '/orders/7');
        $this->assertSame(405, $response['status']);
        $this->assertSame('DELETE, GET', $response['headers']['Allow']);
    }
}

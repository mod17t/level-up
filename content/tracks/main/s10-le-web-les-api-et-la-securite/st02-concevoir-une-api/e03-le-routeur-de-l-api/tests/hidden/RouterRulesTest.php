<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RouterRulesTest extends TestCase
{
    private static function says(string $what): Closure
    {
        return fn (array $p) => ['status' => 200, 'headers' => [], 'body' => ['route' => $what, 'params' => $p]];
    }

    #[TestDox('Une route fixe l\'emporte sur un paramètre, quel que soit l\'ordre d\'enregistrement')]
    public function test_priorite(): void
    {
        $router = new Router();
        $router->add('GET', '/events/{id}', self::says('param'));
        $router->add('GET', '/events/featured', self::says('fixe'));
        $this->assertSame('fixe', $router->dispatch('GET', '/events/featured')['body']['route']);
        $this->assertSame('param', $router->dispatch('GET', '/events/42')['body']['route']);
    }

    #[TestDox('La priorité se décide au premier segment qui diffère')]
    public function test_priorite_segment(): void
    {
        $router = new Router();
        $router->add('GET', '/{section}/tickets/{id}', self::says('a'));
        $router->add('GET', '/events/{id}/{sub}', self::says('b'));
        $router->add('GET', '/events/{id}/tickets', self::says('c'));
        $this->assertSame('c', $router->dispatch('GET', '/events/7/tickets')['body']['route']);
        $this->assertSame('b', $router->dispatch('GET', '/events/7/seats')['body']['route']);
        $this->assertSame('a', $router->dispatch('GET', '/shows/tickets/9')['body']['route']);
    }

    #[TestDox('À égalité, la première route enregistrée')]
    public function test_egalite(): void
    {
        $router = new Router();
        $router->add('GET', '/a/{x}', self::says('premiere'));
        $router->add('GET', '/a/{y}', self::says('seconde'));
        $this->assertSame('premiere', $router->dispatch('GET', '/a/1')['body']['route']);
    }

    #[TestDox('Plusieurs paramètres, décodés')]
    public function test_parametres(): void
    {
        $router = new Router();
        $router->add('GET', '/venues/{venue}/rooms/{room}', self::says('r'));
        $this->assertSame(['venue' => 'Le Zénith', 'room' => 'A/B'], $router->dispatch('GET', '/venues/Le%20Z%C3%A9nith/rooms/A%2FB')['body']['params']);
    }

    #[TestDox('Un paramètre garde tous ses caractères après le décodage imposé')]
    public function test_plus_dans_le_chemin(): void
    {
        $router = new Router();
        $router->add('GET', '/tags/{tag}', self::says('t'));
        $this->assertSame(
            ['tag' => 'jazz+blues'],
            $router->dispatch('GET', '/tags/jazz+blues')['body']['params'],
            "Un caractère du segment a changé au décodage : relis quelle fonction l'énoncé impose, et en quoi elle diffère de sa voisine."
        );
    }

    #[TestDox('La barre finale, les segments vides et le nombre de segments comptent')]
    public function test_correspondance_exacte(): void
    {
        $router = new Router();
        $router->add('GET', '/orders', self::says('liste'));
        $router->add('GET', '/orders/{id}', self::says('une'));
        $this->assertSame(404, $router->dispatch('GET', '/orders/')['status']);
        $this->assertSame(404, $router->dispatch('GET', '/orders/7/extra')['status']);
        $this->assertSame(404, $router->dispatch('GET', '/Orders')['status']);
        $this->assertSame('liste', $router->dispatch('GET', '/orders')['body']['route']);
    }

    #[TestDox('Allow : toutes les routes qui correspondent au chemin, sans doublon, triées')]
    public function test_allow(): void
    {
        $router = new Router();
        $router->add('POST', '/orders', self::says('x'));
        $router->add('GET', '/orders', self::says('x'));
        $router->add('GET', '/{collection}', self::says('x'));
        $router->add('PATCH', '/{collection}', self::says('x'));
        $response = $router->dispatch('DELETE', '/orders');
        $this->assertSame([
            'status' => 405,
            'headers' => ['Content-Type' => 'application/problem+json', 'Allow' => 'GET, PATCH, POST'],
            'body' => ['type' => 'about:blank', 'title' => 'Méthode non permise', 'status' => 405],
        ], $response);
    }

    #[TestDox('Les données invalides : 422 avec le détail par champ')]
    public function test_422(): void
    {
        $router = new Router();
        $router->add('POST', '/orders', fn () => throw new ValidationFailed(['quantity' => 'doit être entre 1 et 10']));
        $this->assertSame([
            'status' => 422,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => 'Données invalides', 'status' => 422, 'errors' => ['quantity' => 'doit être entre 1 et 10']],
        ], $router->dispatch('POST', '/orders'));
    }

    #[TestDox('Une erreur inattendue : 500 muet côté client, détaillé dans le journal')]
    public function test_500(): void
    {
        $router = new Router();
        $router->add('GET', '/orders/{id}', fn () => throw new PDOException('SQLSTATE[42S02]: table scene.orders_v2 inconnue'));
        $router->add('GET', '/events/{id}', fn () => throw new TypeError('Argument #1 must be of type int'));
        $response = $router->dispatch('GET', '/orders/1');
        $this->assertSame([
            'status' => 500,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => 'Erreur interne', 'status' => 500],
        ], $response);
        $router->dispatch('GET', '/events/1');
        $this->assertSame([
            'PDOException: SQLSTATE[42S02]: table scene.orders_v2 inconnue',
            'TypeError: Argument #1 must be of type int',
        ], $router->journal());
    }

    #[TestDox('Les réponses normales ne remplissent pas le journal')]
    public function test_journal_vide(): void
    {
        $router = new Router();
        $router->add('GET', '/x', self::says('x'));
        $router->dispatch('GET', '/x');
        $router->dispatch('GET', '/y');
        $router->dispatch('POST', '/x');
        $this->assertSame([], $router->journal());
    }

    #[TestDox('La racine')]
    public function test_racine(): void
    {
        $router = new Router();
        $router->add('GET', '/', self::says('racine'));
        $this->assertSame('racine', $router->dispatch('GET', '/')['body']['route']);
        $this->assertSame(404, $router->dispatch('GET', '//')['status']);
    }
}

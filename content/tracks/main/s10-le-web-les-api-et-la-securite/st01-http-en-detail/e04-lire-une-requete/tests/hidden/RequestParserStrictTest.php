<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RequestParserStrictTest extends TestCase
{
    private static function rejects(string $raw): ?string
    {
        try {
            RequestParser::parse($raw);
            return 'acceptée : ' . json_encode($raw);
        } catch (BadRequest) {
            return null;
        } catch (Throwable $e) {
            return get_class($e) . ' au lieu de BadRequest : ' . json_encode($raw);
        }
    }

    #[TestDox('Les requêtes mal formées ou ambiguës sont refusées avec BadRequest')]
    public function test_refus(): void
    {
        $bad = [
            "GET / HTTP/1.1\r\nHost: a\r\n",                                    // pas de ligne vide
            "GET /  HTTP/1.1\r\nHost: a\r\n\r\n",                                // deux espaces
            "GET / HTTP/1.1 x\r\nHost: a\r\n\r\n",                               // quatre parties
            "get / HTTP/1.1\r\nHost: a\r\n\r\n",                                 // méthode en minuscules
            "GET events HTTP/1.1\r\nHost: a\r\n\r\n",                            // cible sans /
            "GET / HTTP/2.0\r\nHost: a\r\n\r\n",                                 // version
            "GET / HTTP/1.1\r\n\r\n",                                            // pas de Host
            "GET / HTTP/1.1\r\nHost: a\r\nHost: b\r\n\r\n",                      // Host répété
            "GET / HTTP/1.1\r\nHost: a\r\nX-Test\r\n\r\n",                       // pas de deux-points
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length : 5\r\n\r\nhello",     // espace avant :
            "POST / HTTP/1.1\r\nHost: a\r\nContent Length: 5\r\n\r\nhello",      // espace dans le nom
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: -1\r\n\r\n",          // pas un entier
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5x\r\n\r\nhello",
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: +5\r\n\r\nhello",
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 10\r\n\r\nhello",     // corps trop court
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nContent-Length: 6\r\n\r\nhello!", // longueurs contradictoires
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5\n\r\n\r\nhello",   // saut de ligne dans la valeur
            "GET / HTTP/1.1\r\nHost: a\r\nX(y): 1\r\n\r\n",                        // caractère interdit dans le nom
            "POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n5\r\nhello\r\n0\r\n\r\n",
            "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nTransfer-Encoding: chunked\r\n\r\nhello",
        ];
        $errors = array_values(array_filter(array_map(self::rejects(...), $bad)));
        $this->assertSame([], $errors);
    }

    #[TestDox('Le nom des en-têtes est insensible à la casse, les valeurs sont nettoyées')]
    public function test_entetes(): void
    {
        $raw = "GET / HTTP/1.1\r\nHOST: a\r\nAccept-Language:\t fr ,en \t\r\nX-Empty:\r\n\r\n";
        $this->assertSame(['host' => 'a', 'accept-language' => 'fr ,en', 'x-empty' => ''], RequestParser::parse($raw)['headers']);
    }

    #[TestDox('Un en-tête répété est joint par une virgule')]
    public function test_repetes(): void
    {
        $raw = "GET / HTTP/1.1\r\nHost: a\r\nAccept: text/html\r\naccept: application/json\r\n\r\n";
        $this->assertSame('text/html, application/json', RequestParser::parse($raw)['headers']['accept']);
    }

    #[TestDox('Deux Content-Length identiques : acceptés, gardés une fois')]
    public function test_longueurs_identiques(): void
    {
        $parsed = RequestParser::parse("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nContent-Length: 5\r\n\r\nhello");
        $this->assertSame('5', $parsed['headers']['content-length']);
        $this->assertSame('hello', $parsed['body']);
    }

    #[TestDox('Le corps se mesure en octets')]
    public function test_octets(): void
    {
        $body = 'Scène';   // 6 octets en UTF-8
        $parsed = RequestParser::parse("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 6\r\n\r\n{$body}!!");
        $this->assertSame('Scène', $parsed['body']);
    }

    #[TestDox('Un corps qui contient lui-même une ligne vide')]
    public function test_corps_ligne_vide(): void
    {
        $body = "a\r\n\r\nb";
        $parsed = RequestParser::parse("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 6\r\n\r\n$body");
        $this->assertSame($body, $parsed['body']);
    }

    #[TestDox('Sans Content-Length, le corps est vide')]
    public function test_sans_longueur(): void
    {
        $this->assertSame('', RequestParser::parse("GET / HTTP/1.1\r\nHost: a\r\n\r\nGET /suite HTTP/1.1")['body']);
    }

    #[TestDox('Content-Length: 0')]
    public function test_longueur_nulle(): void
    {
        $this->assertSame('', RequestParser::parse("DELETE /orders/7 HTTP/1.1\r\nHost: a\r\nContent-Length: 0\r\n\r\n")['body']);
    }

    #[TestDox('La chaîne de requête : décodage, valeurs vides, dernière valeur gardée')]
    public function test_query(): void
    {
        $raw = "GET /search?q=caf%C3%A9+concert&&flag&page=1&page=3&a%20b=c%3Dd HTTP/1.1\r\nHost: a\r\n\r\n";
        $parsed = RequestParser::parse($raw);
        $this->assertSame('/search', $parsed['path']);
        $this->assertSame(['q' => 'café concert', 'flag' => '', 'page' => '3', 'a b' => 'c=d'], $parsed['query']);
    }

    #[TestDox('Les noms avec points ou crochets ne sont pas transformés')]
    public function test_query_brute(): void
    {
        $parsed = RequestParser::parse("GET /?user.name=x&tags[]=a HTTP/1.1\r\nHost: a\r\n\r\n");
        $this->assertSame(['user.name' => 'x', 'tags[]' => 'a'], $parsed['query']);
    }

    #[TestDox('HTTP/1.0 sans Host est accepté')]
    public function test_http10(): void
    {
        $parsed = RequestParser::parse("GET /health HTTP/1.0\r\n\r\n");
        $this->assertSame(['GET', '/health', [], 'HTTP/1.0', []], [$parsed['method'], $parsed['path'], $parsed['query'], $parsed['version'], $parsed['headers']]);
    }

    #[TestDox('Un « ? » final donne une chaîne de requête vide')]
    public function test_point_d_interrogation(): void
    {
        $parsed = RequestParser::parse("GET /events? HTTP/1.1\r\nHost: a\r\n\r\n");
        $this->assertSame(['/events', []], [$parsed['path'], $parsed['query']]);
    }
}

<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RequestParserTest extends TestCase
{
    #[TestDox('Un GET avec une chaîne de requête')]
    public function test_get(): void
    {
        $raw = "GET /events/42?lang=fr&page=2 HTTP/1.1\r\nHost: api.scene.example\r\nAccept: application/json\r\n\r\n";
        $this->assertSame([
            'method' => 'GET',
            'path' => '/events/42',
            'query' => ['lang' => 'fr', 'page' => '2'],
            'version' => 'HTTP/1.1',
            'headers' => ['host' => 'api.scene.example', 'accept' => 'application/json'],
            'body' => '',
        ], RequestParser::parse($raw));
    }

    #[TestDox('Le corps fait exactement Content-Length octets')]
    public function test_corps(): void
    {
        $raw = "POST /orders HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\n\r\nhelloGET / HTTP/1.1";
        $this->assertSame('hello', RequestParser::parse($raw)['body']);
    }

    #[TestDox('Deux Content-Length différents : BadRequest')]
    public function test_deux_longueurs(): void
    {
        $this->expectException(BadRequest::class);
        RequestParser::parse("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nContent-Length: 50\r\n\r\nhello");
    }
}

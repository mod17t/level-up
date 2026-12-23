<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ConditionalGetMatchTest extends TestCase
{
    private static function etag(string $body): string
    {
        return ConditionalGet::respond('GET', [], $body)['headers']['ETag'];
    }

    #[TestDox('Une version périmée : 200 avec le nouveau corps')]
    public function test_perimee(): void
    {
        $old = self::etag('catalogue v1');
        $response = ConditionalGet::respond('GET', ['if-none-match' => $old], 'catalogue v2');
        $this->assertSame(200, $response['status']);
        $this->assertSame('catalogue v2', $response['body']);
        $this->assertNotSame($old, $response['headers']['ETag']);
    }

    #[TestDox('Plusieurs empreintes, avec des espaces')]
    public function test_liste(): void
    {
        $etag = self::etag('v3');
        $header = '"0000000000000000" ,  ' . $etag . ' , "1111111111111111"';
        $this->assertSame(304, ConditionalGet::respond('GET', ['if-none-match' => $header], 'v3')['status']);
        $this->assertSame(200, ConditionalGet::respond('GET', ['if-none-match' => '"0000000000000000", "1111111111111111"'], 'v3')['status']);
    }

    #[TestDox('Une empreinte faible correspond pour un GET')]
    public function test_faible(): void
    {
        $etag = self::etag('v4');
        $this->assertSame(304, ConditionalGet::respond('GET', ['if-none-match' => 'W/' . $etag], 'v4')['status']);
    }

    #[TestDox('Une étoile correspond à toute version')]
    public function test_etoile(): void
    {
        $this->assertSame(304, ConditionalGet::respond('GET', ['if-none-match' => '*'], 'v5')['status']);
        $this->assertSame(304, ConditionalGet::respond('GET', ['if-none-match' => ' * '], 'v5')['status']);
    }

    #[TestDox('Une empreinte sans guillemets ne correspond pas')]
    public function test_sans_guillemets(): void
    {
        $bare = trim(self::etag('v6'), '"');
        $this->assertSame(200, ConditionalGet::respond('GET', ['if-none-match' => $bare], 'v6')['status']);
    }

    #[TestDox('HEAD : pas de corps, mais la longueur du corps complet')]
    public function test_head(): void
    {
        $response = ConditionalGet::respond('HEAD', [], 'Scène');
        $this->assertSame(200, $response['status']);
        $this->assertSame('', $response['body']);
        $this->assertSame('6', $response['headers']['Content-Length']);
    }

    #[TestDox('HEAD avec la bonne empreinte : 304')]
    public function test_head_304(): void
    {
        $etag = self::etag('v7');
        $this->assertSame(304, ConditionalGet::respond('HEAD', ['if-none-match' => $etag], 'v7')['status']);
    }

    #[TestDox('Une valeur vide ne correspond à rien')]
    public function test_vide(): void
    {
        $this->assertSame(200, ConditionalGet::respond('GET', ['if-none-match' => ''], 'v8')['status']);
    }
}

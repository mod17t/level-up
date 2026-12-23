<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ConditionalGetTest extends TestCase
{
    #[TestDox('Première visite : 200 avec l\'empreinte')]
    public function test_premiere(): void
    {
        $response = ConditionalGet::respond('GET', [], '{"events":[]}');
        $this->assertSame(200, $response['status']);
        $this->assertSame('{"events":[]}', $response['body']);
        $this->assertMatchesRegularExpression('/^"[0-9a-f]{16}"$/', $response['headers']['ETag']);
    }

    #[TestDox('Le client a la bonne version : 304 sans corps')]
    public function test_304(): void
    {
        $etag = ConditionalGet::respond('GET', [], 'catalogue v1')['headers']['ETag'];
        $response = ConditionalGet::respond('GET', ['if-none-match' => $etag], 'catalogue v1');
        $this->assertSame(['status' => 304, 'headers' => ['ETag' => $etag, 'Cache-Control' => 'no-cache'], 'body' => ''], $response);
    }
}

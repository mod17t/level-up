<?php

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BracketCheckerEdgeTest extends TestCase
{
    /** @return array<string, array{string, ?int}> */
    public static function cases(): array
    {
        return [
            'vide' => ['', null],
            'sans symbole' => ['heure > 22', null],
            'imbrication profonde' => ['{[(())]}[]{}', null],
            'fermant sans ouvrant' => ['a)', 1],
            'fermant en tête' => [']', 0],
            'ouvrant jamais fermé' => ['(a and b', 0],
            'plus ancien resté ouvert' => ['x [ ( {} ', 2],
            'fermé trop tôt' => ['( [ ) ]', 4],
            'apostrophe non fermée' => ["zone = 'nord", 7],
            'erreur avant apostrophe' => ["] zone = 'nord", 0],
            'ouvrant avant apostrophe non fermée' => ["( zone = 'nord", 0],
            'apostrophes multiples' => ["a = ')' or b = '(' or (c = '}')", null],
            'apostrophe dans une parenthèse' => ["(a = ')'", 0],
            'fermants en trop après bien formé' => ['(a)(b))', 6],
        ];
    }

    #[DataProvider('cases')]
    #[TestDox('Cas limites des règles')]
    public function test_cases(string $rule, ?int $expected): void
    {
        $this->assertSame($expected, BracketChecker::firstError($rule));
    }

    #[TestDox('Une règle de 300 001 symboles se vérifie en moins d\'une seconde')]
    public function test_volume(): void
    {
        $rule = str_repeat('([{', 50_000) . str_repeat('}])', 50_000) . ')';
        $start = microtime(true);
        $this->assertSame(300_000, BracketChecker::firstError($rule));
        $this->assertLessThan(1.0, microtime(true) - $start, 'Une très longue règle doit se vérifier en un seul passage.');
    }
}

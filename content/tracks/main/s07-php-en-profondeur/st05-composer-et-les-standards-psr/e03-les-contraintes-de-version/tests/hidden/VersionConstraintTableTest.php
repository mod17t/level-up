<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VersionConstraintTableTest extends TestCase
{
    /** @return list<array{string, string, bool}> */
    private static function table(): array
    {
        $rows = [
            ['^1.4', '1.4.0', true], ['^1.4', '1.3.9', false], ['^1.4', '1.99.99', true], ['^1.4', '2.0.0', false],
            ['^1.4.2', '1.4.1', false], ['^1.4.2', '1.4.2', true], ['^1.4.2', '1.10.0', true],
            ['^2', '2.0.0', true], ['^2', '1.9.9', false], ['^2', '2.8.1', true], ['^2', '3.0.0', false],
            ['^0.4', '0.4.0', true], ['^0.4', '0.4.9', true], ['^0.4', '0.5.0', false], ['^0.4', '0.3.9', false],
            ['^0.4.3', '0.4.2', false], ['^0.4.3', '0.4.7', true], ['^0.4.3', '0.5.0', false],
            ['^0.0.3', '0.0.3', true], ['^0.0.3', '0.0.4', false], ['^0.0.3', '0.0.2', false],
            ['^0.0', '0.0.7', true], ['^0.0', '0.1.0', false],
            ['^0', '0.9.9', true], ['^0', '1.0.0', false],
            ['~1.4', '1.4.0', true], ['~1.4', '1.9.0', true], ['~1.4', '2.0.0', false], ['~1.4', '1.3.0', false],
            ['~1.4.2', '1.4.2', true], ['~1.4.2', '1.4.9', true], ['~1.4.2', '1.5.0', false], ['~1.4.2', '1.4.1', false],
            ['~2', '2.5.0', true], ['~2', '3.0.0', false],
            ['1.4.*', '1.4.0', true], ['1.4.*', '1.4.17', true], ['1.4.*', '1.5.0', false], ['1.4.*', '1.3.9', false],
            ['0.0.0', '0.0.0', true], ['10.2.3', '10.2.3', true], ['10.2.3', '1.2.3', false],
            ['^1.10', '1.9.0', false], ['^1.10', '1.10.0', true],
        ];
        return $rows;
    }

    #[TestDox('Toute la table des contraintes')]
    public function test_table(): void
    {
        $misjudged = [];
        foreach (self::table() as [$constraint, $version, $expected]) {
            try {
                $ok = VersionConstraint::satisfies($constraint, $version) === $expected;
            } catch (Throwable) {
                $ok = false;
            }
            if (!$ok) {
                $misjudged[$constraint] = $constraint;
            }
        }
        $this->assertSame(
            [],
            array_values($misjudged),
            'Ces contraintes jugent mal au moins une version : relis la règle de leur opérateur dans l\'énoncé.'
        );
    }

    /** @return array<string, array{string, string}> */
    private static function malformed(): array
    {
        return [
            'version à deux parties' => ['^1.4', '1.4'],
            'version préfixée' => ['^1.4', 'v1.4.2'],
            'version vide' => ['^1.4', ''],
            'contrainte sans nombre' => ['^', '1.0.0'],
            'opérateur non géré' => ['>=1.0', '1.0.0'],
            'joker en lettre' => ['1.4.x', '1.4.0'],
            'exacte incomplète' => ['1.4', '1.4.0'],
            'quatre parties' => ['^1.2.3.4', '1.2.3'],
            'contrainte vide' => ['', '1.0.0'],
        ];
    }

    #[TestDox('Une version ou une contrainte mal écrite est refusée')]
    public function test_illisible(): void
    {
        $accepted = [];
        foreach (self::malformed() as $case => [$constraint, $version]) {
            try {
                VersionConstraint::satisfies($constraint, $version);
                $accepted[] = $case;
            } catch (InvalidArgumentException) {
            }
        }
        $this->assertSame([], $accepted, 'Ces cas mal écrits auraient dû lever une InvalidArgumentException.');
    }
}

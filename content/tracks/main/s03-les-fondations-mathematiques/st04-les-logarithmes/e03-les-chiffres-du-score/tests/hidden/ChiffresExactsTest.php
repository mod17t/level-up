<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChiffresExactsTest extends TestCase
{
    #[TestDox('Autour des puissances de 10')]
    public function test_puissances_de_dix(): void
    {
        $this->assertSame([1, 1, 2, 2, 3, 3, 4], array_map(fn (int $n) => Chiffres::decimaux($n), [1, 9, 10, 99, 100, 999, 1000]), 'Une puissance de 10 ajoute un chiffre, le nombre juste avant non.');
    }

    #[TestDox('Autour des puissances de 2')]
    public function test_puissances_de_deux(): void
    {
        $this->assertSame([1, 1, 2, 2, 3, 8, 9], array_map(fn (int $n) => Chiffres::bits($n), [0, 1, 2, 3, 4, 255, 256]), 'Une puissance de 2 ajoute un bit, le nombre juste avant non.');
    }

    #[TestDox('Grands nombres juste sous une puissance')]
    public function test_juste_sous(): void
    {
        $this->assertSame(15, Chiffres::decimaux(10 ** 15 - 1), 'Un nombre fait uniquement de 9, juste sous une puissance de 10 : le logarithme à virgule s’y trompe.');
        $this->assertSame(18, Chiffres::decimaux(999_999_999_999_999_999), 'Le plus grand nombre fait de 9 qui tient dans un entier PHP.');
        $this->assertSame(19, Chiffres::decimaux(10 ** 18), 'Une très grande puissance de 10 exacte.');
        $this->assertSame(62, Chiffres::bits(2 ** 62 - 1), 'Un nombre juste sous une très grande puissance de 2.');
        $this->assertSame(63, Chiffres::bits(2 ** 62), 'Une très grande puissance de 2 exacte.');
    }

    #[TestDox('Le plus grand entier PHP')]
    public function test_max(): void
    {
        $this->assertSame(19, Chiffres::decimaux(PHP_INT_MAX), 'Le plus grand entier de PHP, en chiffres décimaux.');
        $this->assertSame(63, Chiffres::bits(PHP_INT_MAX), 'Le plus grand entier de PHP, en bits.');
    }

    #[TestDox('Nombres négatifs refusés')]
    public function test_negatif(): void
    {
        foreach ([fn () => Chiffres::decimaux(-5), fn () => Chiffres::bits(-1)] as $appel) {
            try {
                $appel();
                $this->fail('Un nombre négatif doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}

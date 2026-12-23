<?php

declare(strict_types=1);

final readonly class OdometerLog
{
    /** @param list<int> $readings */
    private function __construct(private string $plate, private array $readings) {}

    public static function start(string $plate): self
    {
        if (trim($plate) === '') {
            throw new InvalidArgumentException('Plaque vide');
        }
        return new self($plate, []);
    }

    public function record(int $km): self
    {
        if ($km < 0) {
            throw new InvalidArgumentException("Kilométrage négatif : $km");
        }
        $last = $this->last();
        if ($last !== null && $km < $last) {
            throw new DomainException("Le compteur de {$this->plate} recule : $km après $last");
        }
        return new self($this->plate, [...$this->readings, $km]);
    }

    public function plate(): string
    {
        return $this->plate;
    }

    public function count(): int
    {
        return count($this->readings);
    }

    public function last(): ?int
    {
        return $this->readings === [] ? null : $this->readings[count($this->readings) - 1];
    }

    public function distance(): int
    {
        return $this->readings === [] ? 0 : $this->readings[count($this->readings) - 1] - $this->readings[0];
    }
}

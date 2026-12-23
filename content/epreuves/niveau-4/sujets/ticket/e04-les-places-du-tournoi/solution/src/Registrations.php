<?php

declare(strict_types=1);

enum Outcome
{
    case Registered;
    case AlreadyRegistered;
    case Full;
    case Conflict;
}

/**
 * Le stockage des tournois. En production, une table avec une colonne version ; ici, en mémoire.
 * save() n’écrit que si la version n’a pas changé depuis la lecture (verrouillage optimiste).
 */
final class Tournaments
{
    /** @var array<string, array{capacity: int, players: list<string>, version: int}> */
    private array $rows = [];
    public int $saves = 0;
    /** Pour les tests : appelé juste avant chaque écriture, comme si un autre serveur écrivait au même moment. */
    public ?Closure $beforeSave = null;

    public function create(string $id, int $capacity, array $players = []): void
    {
        $this->rows[$id] = ['capacity' => $capacity, 'players' => $players, 'version' => 1];
    }

    /** @return array{capacity: int, players: list<string>, version: int} */
    public function load(string $id): array
    {
        return $this->rows[$id] ?? throw new OutOfBoundsException("Tournoi inconnu : $id");
    }

    /** @param list<string> $players */
    public function save(string $id, array $players, int $expectedVersion): bool
    {
        $this->saves++;
        if ($this->beforeSave !== null) {
            ($this->beforeSave)($this, $id);
        }
        if ($this->rows[$id]['version'] !== $expectedVersion) {
            return false;
        }
        $this->rows[$id]['players'] = $players;
        $this->rows[$id]['version']++;

        return true;
    }

    /** Pour les tests : une écriture directe, comme celle d’\un autre serveur. */
    public function concurrentAdd(string $id, string $player): void
    {
        $this->rows[$id]['players'][] = $player;
        $this->rows[$id]['version']++;
    }
}

final class Registrations
{
    private const MAX_ATTEMPTS = 3;

    public function __construct(private readonly Tournaments $tournaments)
    {
    }

    public function register(string $tournament, string $player): Outcome
    {
        $player = trim($player);
        for ($attempt = 1; $attempt <= self::MAX_ATTEMPTS; $attempt++) {
            // Relire à chaque tentative : les règles se vérifient sur l'état que l'on va remplacer.
            $row = $this->tournaments->load($tournament);
            if (self::contains($row['players'], $player)) {
                return Outcome::AlreadyRegistered;
            }
            if (count($row['players']) >= $row['capacity']) {
                return Outcome::Full;
            }
            if ($this->tournaments->save($tournament, [...$row['players'], $player], $row['version'])) {
                return Outcome::Registered;
            }
        }

        return Outcome::Conflict;
    }

    /** @param list<string> $players */
    private static function contains(array $players, string $player): bool
    {
        $key = mb_strtolower($player);
        foreach ($players as $registered) {
            if (mb_strtolower(trim($registered)) === $key) {
                return true;
            }
        }

        return false;
    }
}

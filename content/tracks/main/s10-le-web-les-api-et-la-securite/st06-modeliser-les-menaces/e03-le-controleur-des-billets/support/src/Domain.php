<?php

declare(strict_types=1);

final class User
{
    /** @param 'client'|'admin'|'controleur' $role */
    public function __construct(public readonly int $id, public readonly string $role)
    {
    }
}

final class Ticket
{
    public function __construct(
        public readonly int $id,
        public int $ownerId,
        public readonly string $event,
        public readonly string $seat,
        public bool $used = false,
        public readonly bool $transferable = true,
    ) {
    }
}

final class TicketStore
{
    /** @var array<int, Ticket> */
    private array $tickets = [];

    public function add(Ticket $ticket): void
    {
        $this->tickets[$ticket->id] = $ticket;
    }

    public function find(int $id): ?Ticket
    {
        return $this->tickets[$id] ?? null;
    }

    /** @return list<Ticket> les billets du propriétaire, par id croissant */
    public function ownedBy(int $ownerId): array
    {
        $owned = array_values(array_filter($this->tickets, fn (Ticket $t) => $t->ownerId === $ownerId));
        usort($owned, fn (Ticket $a, Ticket $b) => $a->id <=> $b->id);
        return $owned;
    }
}

interface CsrfTokens
{
    /** Le jeton anti-CSRF reçu est-il valide pour cet utilisateur ? */
    public function valid(int $userId, ?string $token): bool;
}

interface CustomerDirectory
{
    /** Ce client existe-t-il ? */
    public function exists(int $userId): bool;
}

final class AuditLog
{
    /** @var list<string> */
    private array $lines = [];

    public function record(string $line): void
    {
        $this->lines[] = $line;
    }

    /** @return list<string> */
    public function lines(): array
    {
        return $this->lines;
    }
}

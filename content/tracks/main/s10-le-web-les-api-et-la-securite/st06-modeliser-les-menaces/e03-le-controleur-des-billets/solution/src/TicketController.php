<?php

declare(strict_types=1);

final class TicketController
{
    public function __construct(
        private readonly TicketStore $tickets,
        private readonly CsrfTokens $csrf,
        private readonly CustomerDirectory $directory,
        private readonly AuditLog $audit,
    ) {
    }

    /**
     * @param array<string, mixed> $body
     * @param array<string, string> $headers
     * @return array{status: int, headers: array<string, string>, body: array<string, mixed>}
     */
    public function handle(?User $viewer, string $method, string $path, array $body, array $headers): array
    {
        if ($method === 'GET' && $path === '/tickets') {
            return $viewer === null ? self::unauthenticated() : self::ok([
                'tickets' => array_map(fn (Ticket $t) => $t->id, $this->tickets->ownedBy($viewer->id)),
            ]);
        }

        if (preg_match('#^/tickets/(\d+)(/transfer|/scan)?\z#', $path, $m) !== 1) {
            return self::notFound();
        }
        $id = (int) $m[1];
        $action = $m[2] ?? '';

        return match (true) {
            $method === 'GET' && $action === '' => $this->show($viewer, $id),
            $method === 'POST' && $action === '/transfer' => $this->transfer($viewer, $id, $body, $headers),
            $method === 'POST' && $action === '/scan' => $this->scan($viewer, $id, $headers),
            default => self::notFound(),
        };
    }

    private function show(?User $viewer, int $id): array
    {
        if ($viewer === null) {
            return self::unauthenticated();
        }
        $ticket = $this->tickets->find($id);
        // I : la commande d'un autre est introuvable, pas « interdite ».
        if ($ticket === null || ($ticket->ownerId !== $viewer->id && $viewer->role !== 'admin')) {
            return self::notFound();
        }
        return self::ok(self::view($ticket));
    }

    /**
     * @param array<string, mixed> $body
     * @param array<string, string> $headers
     */
    private function transfer(?User $viewer, int $id, array $body, array $headers): array
    {
        if ($viewer === null) {
            return self::unauthenticated();
        }
        $ticket = $this->tickets->find($id);
        // T : seul le propriétaire transfère, administrateur compris.
        if ($ticket === null || $ticket->ownerId !== $viewer->id) {
            return self::notFound();
        }
        // S : une requête forgée par un autre site n'a pas le jeton.
        if (!$this->csrf->valid($viewer->id, $headers['x-csrf-token'] ?? null)) {
            return self::error(403, 'Accès refusé');
        }
        $to = $body['to'] ?? null;
        if (!is_int($to) || $to === $viewer->id || !$this->directory->exists($to)) {
            return self::error(422, 'Données invalides', ['errors' => ['to' => 'destinataire invalide']]);
        }
        // T : un billet scanné ne se revend pas.
        if ($ticket->used || !$ticket->transferable) {
            return self::error(409, 'Conflit');
        }

        $from = $ticket->ownerId;
        $ticket->ownerId = $to;
        // R : la trace de qui a fait quoi.
        $this->audit->record("transfert billet {$ticket->id} : $from -> $to par {$viewer->id}");
        return self::ok(self::view($ticket));
    }

    /** @param array<string, string> $headers */
    private function scan(?User $viewer, int $id, array $headers): array
    {
        if ($viewer === null) {
            return self::unauthenticated();
        }
        // E : la route des contrôleurs n'est pas celle des clients.
        if ($viewer->role !== 'controleur') {
            return self::error(403, 'Accès refusé');
        }
        if (!$this->csrf->valid($viewer->id, $headers['x-csrf-token'] ?? null)) {
            return self::error(403, 'Accès refusé');
        }
        $ticket = $this->tickets->find($id);
        if ($ticket === null) {
            return self::notFound();
        }
        if ($ticket->used) {
            return self::error(409, 'Conflit');
        }

        $ticket->used = true;
        $this->audit->record("contrôle billet {$ticket->id} par {$viewer->id}");
        return self::ok(self::view($ticket));
    }

    /** @return array<string, mixed> */
    private static function view(Ticket $ticket): array
    {
        return ['id' => $ticket->id, 'event' => $ticket->event, 'seat' => $ticket->seat, 'owner' => $ticket->ownerId, 'used' => $ticket->used];
    }

    /** @param array<string, mixed> $body */
    private static function ok(array $body): array
    {
        return ['status' => 200, 'headers' => ['Content-Type' => 'application/json'], 'body' => $body];
    }

    private static function unauthenticated(): array
    {
        return self::error(401, 'Authentification requise');
    }

    private static function notFound(): array
    {
        return self::error(404, 'Ressource introuvable');
    }

    /** @param array<string, mixed> $extra */
    private static function error(int $status, string $title, array $extra = []): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => $title, 'status' => $status] + $extra,
        ];
    }
}

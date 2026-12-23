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
        if ($viewer === null) {
            return self::error(401, 'Authentification requise');
        }

        if ($method === 'GET' && $path === '/tickets') {
            return self::ok(['tickets' => array_map(fn (Ticket $t) => $t->id, $this->tickets->ownedBy($viewer->id))]);
        }

        if (preg_match('#^/tickets/(\d+)(/transfer|/scan)?$#', $path, $m) === 1) {
            $ticket = $this->tickets->find((int) $m[1]);
            if ($ticket === null) {
                return self::error(404, 'Ressource introuvable');
            }
            $action = $m[2] ?? '';

            if ($method === 'GET' && $action === '') {
                return self::ok(self::view($ticket));
            }

            if ($method === 'POST' && $action === '/transfer') {
                $to = $body['to'] ?? null;
                if (!$this->directory->exists((int) $to)) {
                    return self::error(422, 'Données invalides', ['errors' => ['to' => 'destinataire invalide']]);
                }
                $ticket->ownerId = (int) $to;
                return self::ok(self::view($ticket));
            }

            if ($method === 'POST' && $action === '/scan') {
                $ticket->used = true;
                return self::ok(self::view($ticket));
            }
        }

        return self::error(404, 'Ressource introuvable');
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

<?php

final class Order
{
    public function __construct(public readonly int $id, public readonly ?int $customerId) {}
}

final class Ticket
{
    public function __construct(
        public readonly int $id,
        public readonly int $orderId,
        public readonly int $showId,
        public readonly int $priceCents,
    ) {}
}

final class Show
{
    public function __construct(public readonly int $id, public readonly string $title) {}
}

final class Customer
{
    public function __construct(public readonly int $id, public readonly string $name) {}
}

interface OrderRepository
{
    /** @return list<Order> les commandes du jour, chacune une seule fois */
    public function forDay(string $day): array;
}

interface TicketRepository
{
    /** @return list<Ticket> les billets de la commande, dans l'ordre de leur id */
    public function forOrder(int $orderId): array;

    /**
     * @param list<int> $orderIds des identifiants distincts
     * @return list<Ticket> les billets de toutes ces commandes, dans l'ordre de leur id
     */
    public function forOrders(array $orderIds): array;
}

interface ShowRepository
{
    public function find(int $id): ?Show;

    /**
     * @param list<int> $ids des identifiants distincts
     * @return array<int, Show> indexé par id ; un spectacle introuvable est absent
     */
    public function findMany(array $ids): array;
}

interface CustomerRepository
{
    public function find(int $id): ?Customer;

    /**
     * @param list<int> $ids des identifiants distincts
     * @return array<int, Customer> indexé par id ; un client introuvable est absent
     */
    public function findMany(array $ids): array;
}

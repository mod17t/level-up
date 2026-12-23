<?php

declare(strict_types=1);

final class FineReport
{
    /** Tris autorisés : le choix de l'utilisateur ne fait que sélectionner un de ces fragments. */
    private const ORDERS = [
        'total' => 'total DESC, d.name',
        'name' => 'd.name',
    ];

    /**
     * Amendes non payées des conducteurs actifs d'une agence.
     *
     * @return list<array{driver: string, unpaid: int, total: int}>
     */
    public static function unpaidByDriver(PDO $db, string $agency, int $minTotal, string $sort): array
    {
        if ($minTotal < 0) {
            throw new InvalidArgumentException('Le montant minimal ne peut pas être négatif.');
        }
        if (!array_key_exists($sort, self::ORDERS)) {
            throw new InvalidArgumentException("Tri inconnu : {$sort}.");
        }
        $stmt = $db->prepare(
            'SELECT d.name AS driver, COUNT(f.id) AS unpaid, COALESCE(SUM(f.amount_cents), 0) AS total
               FROM drivers d
               LEFT JOIN fines f ON f.driver_id = d.id AND f.paid_at IS NULL
              WHERE d.active = 1 AND d.agency = :agency
              GROUP BY d.id, d.name
             HAVING COALESCE(SUM(f.amount_cents), 0) >= :min
              ORDER BY ' . self::ORDERS[$sort]
        );
        $stmt->bindValue('agency', $agency);
        $stmt->bindValue('min', $minTotal, PDO::PARAM_INT);   // un vrai entier, comparé à une somme
        $stmt->execute();

        $rows = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $rows[] = ['driver' => $row['driver'], 'unpaid' => (int) $row['unpaid'], 'total' => (int) $row['total']];
        }
        return $rows;
    }
}

<?php

declare(strict_types=1);

final class UrlGuard
{
    private const BLOCKED_V4 = [
        '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
        '172.16.0.0/12', '192.168.0.0/16', '224.0.0.0/4', '240.0.0.0/4',
    ];
    private const BLOCKED_V6 = ['::/128', '::1/128', 'fc00::/7', 'fe80::/10', 'ff00::/8'];

    public function __construct(private readonly Resolver $resolver)
    {
    }

    public function check(string $url): string
    {
        $parts = parse_url($url);
        if ($parts === false || !isset($parts['host']) || $parts['host'] === '') {
            throw new Blocked('url');
        }
        if (strtolower($parts['scheme'] ?? '') !== 'https') {
            throw new Blocked('schema');
        }
        if (isset($parts['user']) || isset($parts['pass'])) {
            throw new Blocked('identifiants');
        }
        if (isset($parts['port']) && $parts['port'] !== 443) {
            throw new Blocked('port');
        }

        $host = $parts['host'];
        if (str_starts_with($host, '[') && str_ends_with($host, ']')) {
            $literal = substr($host, 1, -1);
            if (filter_var($literal, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) === false) {
                throw new Blocked('hote');
            }
            $addresses = [$literal];
        } elseif (filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) !== false) {
            $addresses = [$host];
        } else {
            if (!self::isDomainName($host)) {
                throw new Blocked('hote');
            }
            $addresses = $this->resolver->resolve($host);
            if ($addresses === []) {
                throw new Blocked('resolution');
            }
        }

        // Toutes, pas seulement la première : le DNS appartient peut-être à l'attaquant.
        foreach ($addresses as $address) {
            if (!self::isPublic($address)) {
                throw new Blocked('adresse-interne');
            }
        }
        return $addresses[0];
    }

    private static function isDomainName(string $host): bool
    {
        $labels = explode('.', $host);
        foreach ($labels as $label) {
            if (preg_match('/^[a-z0-9]([a-z0-9-]*[a-z0-9])?\z/i', $label) !== 1) {
                return false;
            }
        }
        // Une dernière étiquette en lettres seulement : pas de 2130706433, ni de 0x7f.1, ni de 127.1.
        return preg_match('/^[a-z]{2,63}\z/i', end($labels)) === 1;
    }

    private static function isPublic(string $address): bool
    {
        $bytes = @inet_pton($address);
        if ($bytes === false) {
            return false;
        }
        if (strlen($bytes) === 16) {
            // ::ffff:a.b.c.d porte une adresse IPv4 : on la juge comme telle.
            if (substr($bytes, 0, 12) === str_repeat("\0", 10) . "\xff\xff") {
                return self::isPublic(inet_ntop(substr($bytes, 12)));
            }
            $ranges = self::BLOCKED_V6;
        } else {
            $ranges = self::BLOCKED_V4;
        }
        foreach ($ranges as $range) {
            if (self::inRange($bytes, $range)) {
                return false;
            }
        }
        return true;
    }

    /** L'adresse (en octets) est-elle dans la plage « réseau/longueur » ? */
    private static function inRange(string $bytes, string $range): bool
    {
        [$network, $length] = explode('/', $range);
        $net = inet_pton($network);
        $length = (int) $length;
        $full = intdiv($length, 8);
        if (strncmp($bytes, $net, $full) !== 0) {
            return false;
        }
        $rest = $length % 8;
        if ($rest === 0) {
            return true;
        }
        $mask = (0xFF << (8 - $rest)) & 0xFF;
        return (ord($bytes[$full]) & $mask) === (ord($net[$full]) & $mask);
    }
}

<?php

/**
 * notif.inc.php — 2014. Appelé par les rappels de concert, les annulations et la newsletter.
 * Chaque canal a sa classe ; cette fonction reste pour les appelants existants.
 */
function formater_notification($canal, $message, $dest)
{
    $channel = Channels::named((string) $canal);

    return $channel === null ? '' : $channel->format((string) $message, (string) $dest);
}

interface Channel
{
    public function format(string $message, string $to): string;
}

final class SmsChannel implements Channel
{
    private const PREFIX = 'SCENE: ';
    private const MAX_BYTES = 160;

    public function format(string $message, string $to): string
    {
        $text = self::PREFIX . trim($message);
        // Limite en octets, pas en caractères : c'est ce que fait l'ancien code (un accent compte double).
        if (strlen($text) > self::MAX_BYTES) {
            $text = substr($text, 0, self::MAX_BYTES - 3) . '...';
        }

        return $to . '|' . $text;
    }
}

final class EmailChannel implements Channel
{
    public function format(string $message, string $to): string
    {
        $lines = explode("\n", trim($message));
        $subject = array_shift($lines);

        return "To: $to\nSubject: [Scène] $subject\n\n" . implode("\n", $lines);
    }
}

final class PushChannel implements Channel
{
    private const MAX_CHARS = 100;

    public function format(string $message, string $to): string
    {
        $message = trim($message);
        if ($message === '') {
            return '';
        }

        return json_encode(['to' => $to, 'title' => 'Scène', 'body' => mb_substr($message, 0, self::MAX_CHARS)]);
    }
}

final class Channels
{
    public static function named(string $name): ?Channel
    {
        return match ($name) {
            'sms' => new SmsChannel(),
            'email' => new EmailChannel(),
            'push' => new PushChannel(),
            default => null,
        };
    }
}

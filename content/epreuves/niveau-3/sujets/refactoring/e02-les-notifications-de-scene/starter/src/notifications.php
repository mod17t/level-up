<?php

/**
 * notif.inc.php — 2014. Appelé par les rappels de concert, les annulations et la newsletter.
 */
function formater_notification($canal, $message, $dest)
{
    $message = trim($message);
    switch ($canal) {
        case 'sms':
            $txt = 'SCENE: ' . $message;
            if (strlen($txt) > 160) $txt = substr($txt, 0, 157) . '...';
            return $dest . '|' . $txt;
        case 'email':
            $lignes = explode("\n", $message);
            $sujet = array_shift($lignes);
            return "To: $dest\nSubject: [Scène] $sujet\n\n" . implode("\n", $lignes);
        case 'push':
            if ($message == '') return '';
            return json_encode(array('to' => $dest, 'title' => 'Scène', 'body' => mb_substr($message, 0, 100)));
        default:
            return '';
    }
}

// La structure à mettre en place : un canal par classe, puis formater_notification délègue.

interface Channel
{
    public function format(string $message, string $to): string;
}

final class SmsChannel implements Channel
{
    public function format(string $message, string $to): string
    {
        return '';
    }
}

final class EmailChannel implements Channel
{
    public function format(string $message, string $to): string
    {
        return '';
    }
}

final class PushChannel implements Channel
{
    public function format(string $message, string $to): string
    {
        return '';
    }
}

final class Channels
{
    public static function named(string $name): ?Channel
    {
        return null;
    }
}

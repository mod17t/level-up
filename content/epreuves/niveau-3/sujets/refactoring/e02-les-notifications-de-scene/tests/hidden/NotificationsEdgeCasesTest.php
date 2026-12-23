<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class NotificationsEdgeCasesTest extends TestCase
{
    /** @return list<string> */
    private static function messages(): array
    {
        return [
            '',
            '   ',
            "\n\n",
            'Rappel',
            "  Concert ce soir\n",
            "Sujet seul\n",
            "Sujet\nLigne 1\nLigne 2",
            "\nSujet après une ligne vide\nCorps",
            "Sujet\n\n\nCorps après des lignes vides",
            str_repeat('a', 152),
            str_repeat('a', 153),
            str_repeat('a', 154),
            str_repeat('à', 76),
            str_repeat('à', 77),
            str_repeat('Zénith ', 30),
            'Lien : https://scene.example.com/billets/42',
            'Guillemets "doubles" et emoji 🎸',
            str_repeat('ü', 120),
        ];
    }

    #[TestDox('formater_notification délègue, sans rien changer')]
    public function test_delegation(): void
    {
        $f = new ReflectionFunction('formater_notification');
        $body = implode('', array_slice(file($f->getFileName()), $f->getStartLine() - 1, $f->getEndLine() - $f->getStartLine() + 1));
        foreach (['SCENE', 'Subject', 'json_encode', 'substr', 'explode'] as $formatting) {
            $this->assertStringNotContainsString($formatting, $body, "formater_notification formate encore elle-même ($formatting) : ce travail revient aux classes.");
        }
        foreach (['sms', 'email', 'push', 'fax', '', 'SMS'] as $canal) {
            foreach (self::messages() as $message) {
                $this->assertSame(
                    self::legacy($canal, $message, 'dest-42'),
                    formater_notification($canal, $message, 'dest-42'),
                    sprintf('Canal « %s », message %s : le résultat a changé.', $canal, json_encode($message)),
                );
            }
        }
    }

    #[TestDox('Chaque classe formate comme l’ancien code')]
    public function test_classes(): void
    {
        foreach (['sms' => SmsChannel::class, 'email' => EmailChannel::class, 'push' => PushChannel::class] as $canal => $class) {
            foreach (self::messages() as $message) {
                $this->assertSame(
                    self::legacy($canal, $message, 'dest-7'),
                    (new $class())->format($message, 'dest-7'),
                    sprintf('%s, message %s.', $class, json_encode($message)),
                );
            }
        }
    }

    #[TestDox('Les noms de canaux')]
    public function test_noms(): void
    {
        $this->assertInstanceOf(SmsChannel::class, Channels::named('sms'));
        $this->assertInstanceOf(EmailChannel::class, Channels::named('email'));
        $this->assertInstanceOf(Channel::class, Channels::named('push'));
        $this->assertNull(Channels::named('SMS'), 'L’ancien code ne reconnaît que les noms en minuscules.');
        $this->assertNull(Channels::named(''));
    }

    /** L'ancienne version, telle qu'elle était avant le ticket. */
    private static function legacy($canal, $message, $dest)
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
}

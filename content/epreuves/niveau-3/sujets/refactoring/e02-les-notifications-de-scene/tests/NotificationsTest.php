<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class NotificationsTest extends TestCase
{
    #[TestDox('formater_notification : des cas relevés en production')]
    public function test_caracterisation(): void
    {
        $this->assertSame('0600000001|SCENE: Concert ce soir à 20 h', formater_notification('sms', "  Concert ce soir à 20 h\n", '0600000001'));
        $this->assertSame("To: lou@example.com\nSubject: [Scène] Annulation\n\nLe concert du 3 est annulé.", formater_notification('email', "Annulation\nLe concert du 3 est annulé.", 'lou@example.com'));
        $this->assertSame('', formater_notification('fax', 'Bonjour', '0100000000'));
        $message = str_repeat('é', 100);
        $this->assertSame('0600000001|SCENE: ' . substr($message, 0, 150) . '...', formater_notification('sms', $message, '0600000001'));
    }

    #[TestDox('La structure : un canal par classe')]
    public function test_structure(): void
    {
        $this->assertInstanceOf(PushChannel::class, Channels::named('push'));
        $this->assertNull(Channels::named('fax'));
        $this->assertSame('0600000001|SCENE: Rappel', (new SmsChannel())->format('Rappel', '0600000001'));
    }
}

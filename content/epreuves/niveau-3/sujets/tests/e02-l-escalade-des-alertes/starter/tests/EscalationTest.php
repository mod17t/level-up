<?php

use PHPUnit\Framework\TestCase;

final class EscalationTest extends TestCase
{
    public function test_une_alerte_critique_envoie_un_sms_tout_de_suite(): void
    {
        $this->assertSame('sms', Escalation::notify('critical', 0, false, '14:00'));
    }

    // Ajoute tes tests ici.
}

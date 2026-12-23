<?php

use PHPUnit\Framework\TestCase;

final class EscalationTest extends TestCase
{
    public function test_une_alerte_critique_envoie_un_sms_tout_de_suite(): void
    {
        $this->assertSame('sms', Escalation::notify('critical', 0, false, '14:00'));
    }

    public function test_une_alerte_acquittee_ne_previent_personne_meme_critique(): void
    {
        $this->assertSame('personne', Escalation::notify('critical', 90, true, '14:00'));
        $this->assertSame('personne', Escalation::notify('warning', 90, true, '14:00'));
    }

    public function test_les_delais_d_un_avertissement(): void
    {
        $this->assertSame('personne', Escalation::notify('warning', 14, false, '14:00'));
        $this->assertSame('email', Escalation::notify('warning', 15, false, '14:00'));
        $this->assertSame('email', Escalation::notify('warning', 59, false, '14:00'));
        $this->assertSame('sms', Escalation::notify('warning', 60, false, '14:00'));
    }

    public function test_le_delai_de_l_astreinte(): void
    {
        $this->assertSame('sms', Escalation::notify('critical', 29, false, '14:00'));
        $this->assertSame('astreinte', Escalation::notify('critical', 30, false, '14:00'));
    }

    public function test_la_nuit_un_email_devient_un_sms(): void
    {
        $this->assertSame('email', Escalation::notify('warning', 20, false, '21:59'));
        $this->assertSame('sms', Escalation::notify('warning', 20, false, '22:00'));
        $this->assertSame('sms', Escalation::notify('warning', 20, false, '05:59'));
        $this->assertSame('email', Escalation::notify('warning', 20, false, '06:00'));
    }

    public function test_la_nuit_ne_change_rien_d_autre(): void
    {
        $this->assertSame('personne', Escalation::notify('warning', 5, false, '23:00'));
        $this->assertSame('astreinte', Escalation::notify('critical', 40, false, '23:00'));
    }
}

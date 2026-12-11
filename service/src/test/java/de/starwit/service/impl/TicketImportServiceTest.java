package de.starwit.service.impl;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

public class TicketImportServiceTest {

    @Test
    void normalizesColors() {
        assertThat(TicketImportService.hex("#AABBCC")).isEqualTo("aabbcc");
        assertThat(TicketImportService.hex("xyz")).isEqualTo("8a94a6");
        assertThat(TicketImportService.hex(null)).isEqualTo("8a94a6");
    }

    @Test
    void acceptsOnlyHttpUrls() {
        assertThat(TicketImportService.safeUrl("https://codeberg.org/a/b/issues/1")).isNotNull();
        assertThat(TicketImportService.safeUrl("javascript:alert(1)")).isNull();
    }

    @Test
    void unknownStateIsOpen() {
        assertThat(TicketImportService.state("closed")).isEqualTo("closed");
        assertThat(TicketImportService.state("weird")).isEqualTo("open");
    }
}

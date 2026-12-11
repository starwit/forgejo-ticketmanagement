package de.starwit.service.dto;

import java.time.Instant;

/**
 * Result of a synchronisation with Forgejo.
 */
public record SyncResultDto(int milestones, int issues, Instant syncedAt) {
}

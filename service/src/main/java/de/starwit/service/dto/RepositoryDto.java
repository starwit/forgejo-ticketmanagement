package de.starwit.service.dto;

import java.time.Instant;

/**
 * Repository as shown in the UI. The access token itself is never included.
 */
public record RepositoryDto(
        Long id,
        String instanceUrl,
        String owner,
        String name,
        String fullName,
        String htmlUrl,
        boolean demo,
        boolean hasToken,
        Instant lastSyncedAt,
        long issueCount,
        long openIssueCount,
        long milestoneCount) {
}

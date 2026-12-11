package de.starwit.service.dto;

import java.time.Instant;

/**
 * Milestone of the ticket overview.
 */
public record MilestoneDto(
        Long id,
        String title,
        String description,
        String state,
        Instant dueOn,
        int openIssues,
        int closedIssues,
        String htmlUrl) {
}

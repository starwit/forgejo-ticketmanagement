package de.starwit.service.dto;

import java.time.Instant;
import java.util.List;

/**
 * Issue of the ticket overview, enriched with its position in the hierarchy
 * and its checklist progress.
 */
public record IssueDto(
        Long number,
        String title,
        String state,
        String body,
        String author,
        List<String> assignees,
        List<LabelDto> labels,
        Long milestoneId,
        Instant dueDate,
        int comments,
        String htmlUrl,
        Instant createdAt,
        Instant updatedAt,
        Instant closedAt,
        Long parentNumber,
        List<Long> childNumbers,
        int checklistDone,
        int checklistTotal) {
}

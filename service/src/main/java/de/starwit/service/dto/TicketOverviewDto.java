package de.starwit.service.dto;

import java.util.List;

/**
 * Everything the ticket overview of one repository needs.
 */
public record TicketOverviewDto(RepositoryDto repository, List<MilestoneDto> milestones, List<IssueDto> issues) {
}

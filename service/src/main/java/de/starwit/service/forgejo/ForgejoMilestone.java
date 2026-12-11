package de.starwit.service.forgejo;

import java.time.OffsetDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Milestone as delivered by the Forgejo API.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ForgejoMilestone(
        Long id,
        String title,
        String description,
        String state,
        @JsonProperty("due_on") OffsetDateTime dueOn,
        @JsonProperty("open_issues") Integer openIssues,
        @JsonProperty("closed_issues") Integer closedIssues) {
}

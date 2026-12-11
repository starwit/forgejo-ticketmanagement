package de.starwit.service.forgejo;

import java.time.OffsetDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Issue as delivered by the Forgejo API. Pull requests carry a non-null
 * {@code pull_request} object.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ForgejoIssue(
        Long number,
        String title,
        String state,
        String body,
        ForgejoUser user,
        ForgejoUser assignee,
        List<ForgejoUser> assignees,
        List<ForgejoLabel> labels,
        ForgejoMilestone milestone,
        Integer comments,
        @JsonProperty("html_url") String htmlUrl,
        @JsonProperty("due_date") OffsetDateTime dueDate,
        @JsonProperty("created_at") OffsetDateTime createdAt,
        @JsonProperty("updated_at") OffsetDateTime updatedAt,
        @JsonProperty("closed_at") OffsetDateTime closedAt,
        @JsonProperty("pull_request") Object pullRequest) {

    public boolean isPullRequest() {
        return pullRequest != null;
    }
}

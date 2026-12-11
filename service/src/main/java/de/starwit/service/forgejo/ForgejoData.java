package de.starwit.service.forgejo;

import java.util.List;

/**
 * Everything loaded from Forgejo for one repository.
 */
public record ForgejoData(List<ForgejoMilestone> milestones, List<ForgejoIssue> issues) {
}

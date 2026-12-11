package de.starwit.service.impl;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.starwit.persistence.entity.IssueEntity;
import de.starwit.persistence.entity.LabelEntity;
import de.starwit.persistence.entity.MilestoneEntity;
import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.repository.IssueRepository;
import de.starwit.persistence.repository.LabelRepository;
import de.starwit.persistence.repository.MilestoneRepository;
import de.starwit.persistence.repository.RepositoryRepository;
import de.starwit.service.dto.SyncResultDto;
import de.starwit.service.forgejo.ForgejoData;
import de.starwit.service.forgejo.ForgejoIssue;
import de.starwit.service.forgejo.ForgejoLabel;
import de.starwit.service.forgejo.ForgejoMilestone;
import de.starwit.service.forgejo.ForgejoUser;
import jakarta.persistence.EntityNotFoundException;

/**
 * Replaces the stored milestones, labels and issues of a repository with the
 * data loaded from Forgejo.
 */
@Service
public class TicketImportService {

    static final int MAX_BODY_LENGTH = 100_000;

    @Autowired
    private RepositoryRepository repositoryRepository;

    @Autowired
    private MilestoneRepository milestoneRepository;

    @Autowired
    private LabelRepository labelRepository;

    @Autowired
    private IssueRepository issueRepository;

    /**
     * Replaces all ticket data of the repository in one transaction.
     *
     * @param repositoryId    repository to update
     * @param data            data loaded from Forgejo
     * @param tokenToRemember token to store, or null to keep the stored token
     */
    @Transactional
    public SyncResultDto replaceAll(Long repositoryId, ForgejoData data, String tokenToRemember) {
        issueRepository.deleteAllByRepositoryId(repositoryId);
        labelRepository.deleteAllByRepositoryId(repositoryId);
        milestoneRepository.deleteAllByRepositoryId(repositoryId);

        RepositoryEntity repo = repositoryRepository.findById(repositoryId)
                .orElseThrow(() -> new EntityNotFoundException(String.valueOf(repositoryId)));

        // Milestones: from the list plus those only known through their issues
        Map<Long, ForgejoMilestone> msById = new LinkedHashMap<>();
        data.milestones().stream().filter(m -> m != null && m.id() != null).forEach(m -> msById.put(m.id(), m));
        data.issues().stream().map(ForgejoIssue::milestone)
                .filter(m -> m != null && m.id() != null)
                .forEach(m -> msById.putIfAbsent(m.id(), m));
        Map<Long, MilestoneEntity> milestones = new LinkedHashMap<>();
        msById.values().forEach(m -> milestones.put(m.id(), milestoneRepository.save(toEntity(repo, m))));

        // Labels: one per name
        Map<String, LabelEntity> labels = new LinkedHashMap<>();
        for (ForgejoIssue issue : data.issues()) {
            if (issue.labels() == null) {
                continue;
            }
            for (ForgejoLabel l : issue.labels()) {
                if (l == null || l.name() == null || l.name().isBlank() || labels.containsKey(l.name())) {
                    continue;
                }
                LabelEntity label = new LabelEntity();
                label.setRepository(repo);
                label.setName(truncate(l.name(), 255));
                label.setColor(hex(l.color()));
                labels.put(l.name(), labelRepository.save(label));
            }
        }

        // Issues: no pull requests, one per number
        Set<Long> seen = new LinkedHashSet<>();
        List<IssueEntity> issues = new ArrayList<>();
        for (ForgejoIssue i : data.issues()) {
            if (i.isPullRequest() || i.number() == null || !seen.add(i.number())) {
                continue;
            }
            IssueEntity e = new IssueEntity();
            e.setRepository(repo);
            e.setIssueNumber(i.number());
            e.setTitle(i.title() == null || i.title().isBlank() ? "#" + i.number() : truncate(i.title(), 1000));
            e.setState(state(i.state()));
            e.setBody(truncate(i.body(), MAX_BODY_LENGTH));
            e.setAuthor(i.user() == null ? null : truncate(i.user().name(), 255));
            e.setAssignees(assignees(i));
            e.setComments(i.comments() == null ? 0 : i.comments());
            e.setHtmlUrl(safeUrl(i.htmlUrl()));
            e.setDueDate(instant(i.dueDate()));
            e.setCreatedAt(instant(i.createdAt()));
            e.setUpdatedAt(instant(i.updatedAt()));
            e.setClosedAt(instant(i.closedAt()));
            if (i.milestone() != null && i.milestone().id() != null) {
                e.setMilestone(milestones.get(i.milestone().id()));
            }
            Set<LabelEntity> issueLabels = new LinkedHashSet<>();
            if (i.labels() != null) {
                i.labels().stream().filter(l -> l != null && labels.containsKey(l.name()))
                        .forEach(l -> issueLabels.add(labels.get(l.name())));
            }
            e.setLabels(issueLabels);
            issues.add(e);
        }
        issueRepository.saveAll(issues);

        Instant now = Instant.now();
        repo.setLastSyncedAt(now);
        if (tokenToRemember != null && !tokenToRemember.isBlank()) {
            repo.setAccessToken(tokenToRemember.trim());
        }
        repositoryRepository.save(repo);
        return new SyncResultDto(milestones.size(), issues.size(), now);
    }

    private static MilestoneEntity toEntity(RepositoryEntity repo, ForgejoMilestone m) {
        MilestoneEntity e = new MilestoneEntity();
        e.setRepository(repo);
        e.setForgejoId(m.id());
        e.setTitle(m.title() == null || m.title().isBlank() ? "-" : truncate(m.title(), 255));
        e.setDescription(m.description());
        e.setState(state(m.state()));
        e.setDueOn(instant(m.dueOn()));
        e.setOpenIssues(m.openIssues() == null ? 0 : m.openIssues());
        e.setClosedIssues(m.closedIssues() == null ? 0 : m.closedIssues());
        return e;
    }

    private static List<String> assignees(ForgejoIssue i) {
        List<ForgejoUser> users = i.assignees() != null && !i.assignees().isEmpty()
                ? i.assignees()
                : (i.assignee() != null ? List.of(i.assignee()) : List.of());
        return users.stream()
                .filter(Objects::nonNull)
                .map(ForgejoUser::name)
                .filter(n -> n != null && !n.isBlank() && !n.contains(","))
                .distinct()
                .toList();
    }

    static String state(String state) {
        return "closed".equals(state) ? "closed" : "open";
    }

    static String hex(String color) {
        String c = color == null ? "" : color.replace("#", "").trim();
        return c.matches("^[0-9a-fA-F]{6}$") ? c.toLowerCase() : "8a94a6";
    }

    static String safeUrl(String url) {
        return url != null && (url.startsWith("https://") || url.startsWith("http://")) ? truncate(url, 1000) : null;
    }

    private static Instant instant(OffsetDateTime dateTime) {
        return dateTime == null ? null : dateTime.toInstant();
    }

    private static String truncate(String s, int max) {
        return s == null || s.length() <= max ? s : s.substring(0, max);
    }
}

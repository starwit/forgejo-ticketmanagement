package de.starwit.service.impl;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.starwit.persistence.entity.IssueEntity;
import de.starwit.persistence.entity.MilestoneEntity;
import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.repository.IssueRepository;
import de.starwit.persistence.repository.MilestoneRepository;
import de.starwit.service.dto.IssueDto;
import de.starwit.service.dto.LabelDto;
import de.starwit.service.dto.MilestoneDto;
import de.starwit.service.dto.TicketOverviewDto;
import de.starwit.service.hierarchy.IssueHierarchy;

/**
 * Builds the ticket overview of a repository: milestones and issues including
 * hierarchy and checklist progress.
 */
@Service
public class TicketOverviewService {

    @Autowired
    private RepositoryService repositoryService;

    @Autowired
    private MilestoneRepository milestoneRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Transactional(readOnly = true)
    public TicketOverviewDto getOverview(Long repositoryId) {
        RepositoryEntity repo = repositoryService.findById(repositoryId);

        List<MilestoneDto> milestones = milestoneRepository.findAllByRepositoryId(repositoryId).stream()
                .map(m -> toDto(repo, m))
                .toList();

        List<IssueEntity> issues = issueRepository.findAllWithDetailsByRepositoryId(repositoryId);
        Map<Long, IssueHierarchy.Checklist> checklists = new LinkedHashMap<>();
        issues.forEach(i -> checklists.put(i.getIssueNumber(), IssueHierarchy.parseBody(i.getBody())));
        Map<Long, List<Long>> refs = new LinkedHashMap<>();
        checklists.forEach((n, c) -> refs.put(n, c.refs()));
        IssueHierarchy.Structure structure = IssueHierarchy.build(refs);

        List<IssueDto> issueDtos = issues.stream()
                .map(i -> toDto(i, checklists.get(i.getIssueNumber()), structure))
                .toList();

        return new TicketOverviewDto(repositoryService.toDto(repo), milestones, issueDtos);
    }

    private static MilestoneDto toDto(RepositoryEntity repo, MilestoneEntity m) {
        String url = repo.isDemo() ? null
                : repo.getInstanceUrl() + "/" + repo.getOwner() + "/" + repo.getName() + "/milestone/" + m.getForgejoId();
        return new MilestoneDto(m.getId(), m.getTitle(), m.getDescription(), m.getState(), m.getDueOn(),
                m.getOpenIssues(), m.getClosedIssues(), url);
    }

    private static IssueDto toDto(IssueEntity i, IssueHierarchy.Checklist checklist,
            IssueHierarchy.Structure structure) {
        List<LabelDto> labels = i.getLabels().stream()
                .map(l -> new LabelDto(l.getName(), l.getColor()))
                .sorted(Comparator.comparing(LabelDto::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
        return new IssueDto(
                i.getIssueNumber(),
                i.getTitle(),
                i.getState(),
                i.getBody(),
                i.getAuthor(),
                i.getAssignees() == null ? List.of() : List.copyOf(i.getAssignees()),
                labels,
                i.getMilestone() == null ? null : i.getMilestone().getId(),
                i.getDueDate(),
                i.getComments(),
                i.getHtmlUrl(),
                i.getCreatedAt(),
                i.getUpdatedAt(),
                i.getClosedAt(),
                structure.parentOf(i.getIssueNumber()),
                structure.childrenOf(i.getIssueNumber()),
                checklist.done(),
                checklist.total());
    }
}

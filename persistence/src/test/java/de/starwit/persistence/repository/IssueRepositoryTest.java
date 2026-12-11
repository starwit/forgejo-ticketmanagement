package de.starwit.persistence.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import de.starwit.persistence.TestcontainersConfiguration;
import de.starwit.persistence.entity.IssueEntity;
import de.starwit.persistence.entity.LabelEntity;
import de.starwit.persistence.entity.MilestoneEntity;
import de.starwit.persistence.entity.RepositoryEntity;

/**
 * Tests for the issue, milestone and label repositories against the Flyway
 * schema.
 */
@DataJpaTest
@Import(TestcontainersConfiguration.class)
public class IssueRepositoryTest {

    @Autowired
    private RepositoryRepository repositoryRepository;

    @Autowired
    private MilestoneRepository milestoneRepository;

    @Autowired
    private LabelRepository labelRepository;

    @Autowired
    private IssueRepository issueRepository;

    private RepositoryEntity createRepository() {
        RepositoryEntity repo = new RepositoryEntity();
        repo.setInstanceUrl("https://codeberg.org");
        repo.setOwner("owner");
        repo.setName("repo");
        return repositoryRepository.save(repo);
    }

    @Test
    public void canStoreAndLoadIssueWithDetails() {
        RepositoryEntity repo = createRepository();

        MilestoneEntity ms = new MilestoneEntity();
        ms.setRepository(repo);
        ms.setForgejoId(7L);
        ms.setTitle("Version 1.0");
        ms.setState("open");
        ms.setDueOn(Instant.parse("2027-01-01T00:00:00Z"));
        ms = milestoneRepository.save(ms);

        LabelEntity label = new LabelEntity();
        label.setRepository(repo);
        label.setName("Bug");
        label.setColor("d0453a");
        label = labelRepository.save(label);

        IssueEntity issue = new IssueEntity();
        issue.setRepository(repo);
        issue.setMilestone(ms);
        issue.setIssueNumber(12L);
        issue.setTitle("Something is broken");
        issue.setState("open");
        issue.setBody("- [ ] #13");
        issue.setAssignees(List.of("bob", "alice"));
        issue.setLabels(Set.of(label));
        issueRepository.save(issue);
        issueRepository.flush();

        List<IssueEntity> loaded = issueRepository.findAllWithDetailsByRepositoryId(repo.getId());
        assertThat(loaded).hasSize(1);
        IssueEntity result = loaded.get(0);
        assertThat(result.getMilestone().getTitle()).isEqualTo("Version 1.0");
        assertThat(result.getLabels()).extracting(LabelEntity::getName).containsExactly("Bug");
        assertThat(result.getAssignees()).containsExactlyInAnyOrder("alice", "bob");
        assertThat(issueRepository.countByRepositoryIdAndState(repo.getId(), "open")).isEqualTo(1);
    }

    @Test
    public void bulkDeleteRemovesAllDataOfRepository() {
        RepositoryEntity repo = createRepository();

        LabelEntity label = new LabelEntity();
        label.setRepository(repo);
        label.setName("Feature");
        label.setColor("3b6fd8");
        label = labelRepository.save(label);

        IssueEntity issue = new IssueEntity();
        issue.setRepository(repo);
        issue.setIssueNumber(1L);
        issue.setTitle("First");
        issue.setState("closed");
        issue.setLabels(Set.of(label));
        issueRepository.saveAndFlush(issue);

        issueRepository.deleteAllByRepositoryId(repo.getId());
        labelRepository.deleteAllByRepositoryId(repo.getId());
        milestoneRepository.deleteAllByRepositoryId(repo.getId());

        assertThat(issueRepository.countByRepositoryId(repo.getId())).isZero();
        assertThat(labelRepository.findAll()).isEmpty();
    }
}

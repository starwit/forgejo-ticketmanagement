package de.starwit.persistence.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Milestone as delivered by the Forgejo API.
 */
@Entity
@Table(name = "milestone")
public class MilestoneEntity extends AbstractEntity<Long> {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "repository_id", nullable = false)
    private RepositoryEntity repository;

    /** Id of the milestone within Forgejo. */
    @NotNull
    @Column(name = "forgejo_id", nullable = false)
    private Long forgejoId;

    @NotBlank
    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @NotBlank
    @Column(name = "state", nullable = false, length = 20)
    private String state;

    @Column(name = "due_on")
    private Instant dueOn;

    @Column(name = "open_issues", nullable = false)
    private int openIssues;

    @Column(name = "closed_issues", nullable = false)
    private int closedIssues;

    public RepositoryEntity getRepository() {
        return repository;
    }

    public void setRepository(RepositoryEntity repository) {
        this.repository = repository;
    }

    public Long getForgejoId() {
        return forgejoId;
    }

    public void setForgejoId(Long forgejoId) {
        this.forgejoId = forgejoId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Instant getDueOn() {
        return dueOn;
    }

    public void setDueOn(Instant dueOn) {
        this.dueOn = dueOn;
    }

    public int getOpenIssues() {
        return openIssues;
    }

    public void setOpenIssues(int openIssues) {
        this.openIssues = openIssues;
    }

    public int getClosedIssues() {
        return closedIssues;
    }

    public void setClosedIssues(int closedIssues) {
        this.closedIssues = closedIssues;
    }
}

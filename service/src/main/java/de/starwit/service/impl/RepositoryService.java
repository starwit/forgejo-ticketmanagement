package de.starwit.service.impl;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.exception.NotificationException;
import de.starwit.persistence.repository.IssueRepository;
import de.starwit.persistence.repository.MilestoneRepository;
import de.starwit.persistence.repository.RepositoryRepository;
import de.starwit.service.dto.RepositoryDto;

/**
 * Manages the configured Forgejo repositories.
 */
@Service
public class RepositoryService implements ServiceInterface<RepositoryEntity, RepositoryRepository> {

    @Autowired
    private RepositoryRepository repositoryRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private MilestoneRepository milestoneRepository;

    /**
     * Comma separated list of instance URLs repositories may point to. Empty
     * means every instance is allowed.
     */
    @Value("${forgejo.allowed-instances:}")
    String allowedInstances = "";

    @Override
    public RepositoryRepository getRepository() {
        return repositoryRepository;
    }

    @Override
    public List<RepositoryEntity> findAll() {
        return repositoryRepository.findAllByOrderByOwnerAscNameAsc();
    }

    @Transactional(readOnly = true)
    public List<RepositoryDto> findAllDtos() {
        return findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public RepositoryDto findDtoById(Long id) {
        return toDto(findById(id));
    }

    /**
     * Creates a new repository configuration.
     */
    @Transactional
    public RepositoryDto create(RepositoryEntity entity) throws NotificationException {
        entity.setId(null);
        entity.setDemo(false);
        entity.setLastSyncedAt(null);
        normalize(entity);
        checkInstanceAllowed(entity.getInstanceUrl());
        checkUnique(entity);
        return toDto(repositoryRepository.save(entity));
    }

    /**
     * Updates instance, owner and name. A blank token keeps the stored token;
     * use {@link #forgetToken(Long)} to remove it.
     */
    @Transactional
    public RepositoryDto update(RepositoryEntity entity) throws NotificationException {
        RepositoryEntity existing = findById(entity.getId());
        normalize(entity);
        checkInstanceAllowed(entity.getInstanceUrl());
        checkUnique(entity);
        existing.setInstanceUrl(entity.getInstanceUrl());
        existing.setOwner(entity.getOwner());
        existing.setName(entity.getName());
        if (entity.getAccessToken() != null && !entity.getAccessToken().isBlank()) {
            existing.setAccessToken(entity.getAccessToken().trim());
        }
        return toDto(repositoryRepository.save(existing));
    }

    @Transactional
    public RepositoryDto forgetToken(Long id) {
        RepositoryEntity existing = findById(id);
        existing.setAccessToken(null);
        return toDto(repositoryRepository.save(existing));
    }

    @Override
    @Transactional
    public void delete(Long id) throws NotificationException {
        repositoryRepository.delete(findById(id));
    }

    public RepositoryDto toDto(RepositoryEntity e) {
        String htmlUrl = e.isDemo() ? null : e.getInstanceUrl() + "/" + e.getOwner() + "/" + e.getName();
        return new RepositoryDto(
                e.getId(),
                e.getInstanceUrl(),
                e.getOwner(),
                e.getName(),
                e.getOwner() + "/" + e.getName(),
                htmlUrl,
                e.isDemo(),
                e.getAccessToken() != null && !e.getAccessToken().isBlank(),
                e.getLastSyncedAt(),
                issueRepository.countByRepositoryId(e.getId()),
                issueRepository.countByRepositoryIdAndState(e.getId(), "open"),
                milestoneRepository.countByRepositoryId(e.getId()));
    }

    void checkInstanceAllowed(String instanceUrl) throws NotificationException {
        Set<String> allowed = allowedInstanceSet();
        if (!allowed.isEmpty() && !allowed.contains(instanceUrl.toLowerCase(Locale.ROOT))) {
            throw new NotificationException("error.repository.instanceNotAllowed",
                    "This Forgejo instance is not allowed.", instanceUrl);
        }
    }

    Set<String> allowedInstanceSet() {
        if (allowedInstances == null || allowedInstances.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(allowedInstances.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> s.replaceAll("/+$", "").toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
    }

    private void checkUnique(RepositoryEntity entity) throws NotificationException {
        var other = repositoryRepository.findOneByInstanceUrlAndOwnerAndName(
                entity.getInstanceUrl(), entity.getOwner(), entity.getName());
        if (other.isPresent() && !other.get().getId().equals(entity.getId())) {
            throw new NotificationException("error.repository.duplicate", "This repository is already configured.");
        }
    }

    private static void normalize(RepositoryEntity entity) {
        entity.setInstanceUrl(entity.getInstanceUrl().trim().replaceAll("/+$", ""));
        entity.setOwner(entity.getOwner().trim());
        entity.setName(entity.getName().trim());
        if (entity.getAccessToken() != null) {
            String token = entity.getAccessToken().trim();
            entity.setAccessToken(token.isEmpty() ? null : token);
        }
    }
}

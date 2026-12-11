package de.starwit.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.exception.NotificationException;
import de.starwit.service.dto.SyncRequestDto;
import de.starwit.service.dto.SyncResultDto;
import de.starwit.service.forgejo.ForgejoClient;
import de.starwit.service.forgejo.ForgejoData;

/**
 * Loads milestones and issues from Forgejo and stores them. The HTTP calls
 * run outside of the database transaction.
 */
@Service
public class SyncService {

    @Autowired
    private RepositoryService repositoryService;

    @Autowired
    private ForgejoClient forgejoClient;

    @Autowired
    private TicketImportService importService;

    @Autowired
    private DemoDataService demoDataService;

    public SyncResultDto sync(Long repositoryId, SyncRequestDto request) throws NotificationException {
        RepositoryEntity repo = repositoryService.findById(repositoryId);
        if (repo.isDemo()) {
            return importService.replaceAll(repositoryId, demoDataService.buildDemoData(), null);
        }
        repositoryService.checkInstanceAllowed(repo.getInstanceUrl());

        String requestToken = request == null ? null : request.accessToken();
        boolean hasRequestToken = requestToken != null && !requestToken.isBlank();
        String token = hasRequestToken ? requestToken.trim() : repo.getAccessToken();

        ForgejoData data = forgejoClient.fetchAll(repo.getInstanceUrl(), repo.getOwner(), repo.getName(), token);
        String remember = hasRequestToken && Boolean.TRUE.equals(request.rememberToken()) ? token : null;
        return importService.replaceAll(repositoryId, data, remember);
    }
}

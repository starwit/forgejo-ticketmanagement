package de.starwit.rest.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.exception.NotificationException;
import de.starwit.rest.exception.NotificationDto;
import de.starwit.service.dto.RepositoryDto;
import de.starwit.service.dto.SyncRequestDto;
import de.starwit.service.dto.SyncResultDto;
import de.starwit.service.dto.TicketOverviewDto;
import de.starwit.service.impl.DemoDataService;
import de.starwit.service.impl.RepositoryService;
import de.starwit.service.impl.SyncService;
import de.starwit.service.impl.TicketOverviewService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

/**
 * Configured Forgejo repositories, their synchronisation and ticket overview.
 */
@RestController
@RequestMapping(path = "${rest.base-path}/repositories")
public class RepositoryController {

    static final Logger LOG = LoggerFactory.getLogger(RepositoryController.class);

    @Autowired
    private RepositoryService repositoryService;

    @Autowired
    private SyncService syncService;

    @Autowired
    private TicketOverviewService overviewService;

    @Autowired
    private DemoDataService demoDataService;

    @Operation(summary = "Get all repositories")
    @GetMapping
    public List<RepositoryDto> findAll() {
        return repositoryService.findAllDtos();
    }

    @Operation(summary = "Get repository with id")
    @GetMapping(value = "/{id}")
    public RepositoryDto findById(@PathVariable("id") Long id) {
        return repositoryService.findDtoById(id);
    }

    @Operation(summary = "Add a repository (instance URL, owner, name and optional access token)")
    @PostMapping
    public RepositoryDto create(@Valid @RequestBody RepositoryEntity entity) throws NotificationException {
        return repositoryService.create(entity);
    }

    @Operation(summary = "Update a repository. A missing access token keeps the stored one.")
    @PutMapping
    public RepositoryDto update(@Valid @RequestBody RepositoryEntity entity) throws NotificationException {
        return repositoryService.update(entity);
    }

    @Operation(summary = "Delete a repository including its tickets")
    @DeleteMapping(value = "/{id}")
    public void delete(@PathVariable("id") Long id) throws NotificationException {
        repositoryService.delete(id);
    }

    @Operation(summary = "Remove the stored access token")
    @DeleteMapping(value = "/{id}/token")
    public RepositoryDto forgetToken(@PathVariable("id") Long id) {
        return repositoryService.forgetToken(id);
    }

    @Operation(summary = "Create (or refresh) the example repository with invented data")
    @PostMapping(value = "/demo")
    public RepositoryDto createDemo() {
        return demoDataService.createDemo();
    }

    @Operation(summary = "Load milestones and issues from Forgejo")
    @PostMapping(value = "/{id}/sync")
    public SyncResultDto sync(@PathVariable("id") Long id, @RequestBody(required = false) SyncRequestDto request)
            throws NotificationException {
        return syncService.sync(id, request);
    }

    @Operation(summary = "Get milestones and issues of a repository including the ticket hierarchy")
    @GetMapping(value = "/{id}/overview")
    public TicketOverviewDto overview(@PathVariable("id") Long id) {
        return overviewService.getOverview(id);
    }

    @ExceptionHandler(value = { EntityNotFoundException.class })
    public ResponseEntity<Object> handleException(EntityNotFoundException ex) {
        LOG.info("Repository not found. {}", ex.getMessage());
        NotificationDto output = new NotificationDto("error.repository.notfound", "Repository not found.");
        return new ResponseEntity<>(output, HttpStatus.NOT_FOUND);
    }
}

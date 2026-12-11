package de.starwit.rest.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import de.starwit.persistence.exception.NotificationException;
import de.starwit.rest.controller.RepositoryController;
import de.starwit.service.dto.RepositoryDto;
import de.starwit.service.dto.SyncRequestDto;
import de.starwit.service.impl.RepositoryService;
import de.starwit.service.impl.SyncService;
import jakarta.persistence.EntityNotFoundException;

public class RepositoryControllerIntegrationTest {

    @Mock
    private RepositoryService repositoryService;

    @Mock
    private SyncService syncService;

    @InjectMocks
    RepositoryController controller;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testFindAll() {
        RepositoryDto dto = new RepositoryDto(1L, "https://codeberg.org", "o", "n", "o/n", null, false, false, null,
                0, 0, 0);
        when(repositoryService.findAllDtos()).thenReturn(List.of(dto));
        assertEquals(1, controller.findAll().size());
        verify(repositoryService, times(1)).findAllDtos();
    }

    @Test
    void testFindById_EntityNotFoundException() {
        when(repositoryService.findDtoById(2L)).thenThrow(new EntityNotFoundException("Not found"));
        EntityNotFoundException thrown = assertThrows(EntityNotFoundException.class, () -> controller.findById(2L));
        assertEquals("Not found", thrown.getMessage());
    }

    @Test
    void testSyncPassesForgejoErrors() throws Exception {
        SyncRequestDto request = new SyncRequestDto(null, false);
        when(syncService.sync(3L, request))
                .thenThrow(new NotificationException("error.forgejo.notfound", "Repository not found."));
        NotificationException thrown = assertThrows(NotificationException.class, () -> controller.sync(3L, request));
        assertEquals("error.forgejo.notfound", thrown.getExceptionKey());
    }
}

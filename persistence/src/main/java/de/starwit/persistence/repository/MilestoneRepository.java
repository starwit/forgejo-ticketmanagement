package de.starwit.persistence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.starwit.persistence.entity.MilestoneEntity;

/**
 * Milestone Repository class
 */
public interface MilestoneRepository extends CustomRepository<MilestoneEntity, Long> {

    List<MilestoneEntity> findAllByRepositoryId(Long repositoryId);

    long countByRepositoryId(Long repositoryId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from MilestoneEntity m where m.repository.id = :repositoryId")
    int deleteAllByRepositoryId(@Param("repositoryId") Long repositoryId);
}

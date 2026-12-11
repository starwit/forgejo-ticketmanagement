package de.starwit.persistence.repository;

import java.util.List;
import java.util.Optional;

import de.starwit.persistence.entity.RepositoryEntity;

/**
 * Repository for configured Forgejo repositories.
 */
public interface RepositoryRepository extends CustomRepository<RepositoryEntity, Long> {

    List<RepositoryEntity> findAllByOrderByOwnerAscNameAsc();

    Optional<RepositoryEntity> findFirstByDemoTrue();

    Optional<RepositoryEntity> findOneByInstanceUrlAndOwnerAndName(String instanceUrl, String owner, String name);
}

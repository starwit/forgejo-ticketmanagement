package de.starwit.persistence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.starwit.persistence.entity.IssueEntity;

/**
 * Issue Repository class
 */
public interface IssueRepository extends CustomRepository<IssueEntity, Long> {

    /**
     * Loads all issues of a repository including labels and milestone in one
     * query.
     */
    @Query("select distinct i from IssueEntity i left join fetch i.labels left join fetch i.milestone "
            + "where i.repository.id = :repositoryId order by i.issueNumber")
    List<IssueEntity> findAllWithDetailsByRepositoryId(@Param("repositoryId") Long repositoryId);

    long countByRepositoryId(Long repositoryId);

    long countByRepositoryIdAndState(Long repositoryId, String state);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from IssueEntity i where i.repository.id = :repositoryId")
    int deleteAllByRepositoryId(@Param("repositoryId") Long repositoryId);
}

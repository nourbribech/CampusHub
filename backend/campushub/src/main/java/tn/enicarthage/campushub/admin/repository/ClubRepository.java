package tn.enicarthage.campushub.admin.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.enicarthage.campushub.shared.model.Club;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClubRepository extends JpaRepository<Club, Long> {
    List<Club> findByStatut(Club.Statut statut);
    long countByStatut(Club.Statut statut);
    Optional<Club> findByHeadId(Long headId);
}
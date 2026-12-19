package tn.enicarthage.campushub.shared.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.enicarthage.campushub.shared.model.Notification;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findAllByOrderByCreatedAtDesc();
}

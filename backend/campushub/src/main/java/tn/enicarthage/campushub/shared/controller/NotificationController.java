package tn.enicarthage.campushub.shared.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.enicarthage.campushub.shared.model.Notification;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.shared.repository.NotificationRepository;

import java.util.List;

/** Notifications addressed to the logged-in user (any role). */
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<List<Notification>> mine(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(notificationRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(n -> n.isFor(user))
                .toList());
    }
}

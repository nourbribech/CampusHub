package tn.enicarthage.campushub.admin.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import tn.enicarthage.campushub.admin.dto.AdminStatsDto;
import tn.enicarthage.campushub.admin.dto.ClubForm;
import tn.enicarthage.campushub.admin.dto.UserForm;
import tn.enicarthage.campushub.admin.dto.RejectRequest;
import tn.enicarthage.campushub.admin.model.*;
import tn.enicarthage.campushub.admin.service.AdminAnalyticsService;
import tn.enicarthage.campushub.admin.service.AdminService;
import tn.enicarthage.campushub.shared.model.Notification;
import tn.enicarthage.campushub.shared.repository.NotificationRepository;
import tn.enicarthage.campushub.shared.repository.UserRepository;
import java.util.Map;
import tn.enicarthage.campushub.enseignant.model.Evenement;
import tn.enicarthage.campushub.enseignant.model.Reservation;
import tn.enicarthage.campushub.shared.model.Club;
import tn.enicarthage.campushub.shared.model.User;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Slf4j
public class AdminController {

    private final AdminService adminService;
    private final AdminAnalyticsService analyticsService;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    // ── ANALYTICS ──
    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> analytics() {
        return ResponseEntity.ok(analyticsService.analytics());
    }

    // ── NOTIFICATIONS ──
    @GetMapping("/notifications")
    public ResponseEntity<List<Notification>> notifications() {
        return ResponseEntity.ok(notificationRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/notifications")
    public ResponseEntity<Notification> sendNotification(@RequestBody Notification body) {
        if (body.getTitre() == null || body.getTitre().isBlank() || body.getMessage() == null || body.getMessage().isBlank()) {
            throw new IllegalArgumentException("Titre et message sont obligatoires.");
        }
        Notification n = new Notification();
        n.setTitre(body.getTitre().trim());
        n.setMessage(body.getMessage().trim());
        n.setCible(body.getCible() == null ? Notification.Cible.TOUS : body.getCible());
        n.setDestinataires(userRepository.findAll().stream().filter(n::isFor).count());
        return ResponseEntity.status(HttpStatus.CREATED).body(notificationRepository.save(n));
    }

    // ── STATS ──
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    // ── USERS ──
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody UserForm form) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createUser(form));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody UserForm form) {
        return ResponseEntity.ok(adminService.updateUser(id, form));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        adminService.deleteUser(id, admin.getId());
        return ResponseEntity.noContent().build();
    }

    // ── EVENTS ──
    @GetMapping("/events")
    public ResponseEntity<List<Evenement>> getAllEvenements() {
        return ResponseEntity.ok(adminService.getAllEvenements());
    }

    @GetMapping("/events/pending")
    public ResponseEntity<List<Evenement>> getPendingEvenements() {
        return ResponseEntity.ok(adminService.getPendingEvenements());
    }

    @PutMapping("/events/{id}/approuver")
    public ResponseEntity<Evenement> approuverEvenement(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approuverEvenement(id));
    }

    @PutMapping("/events/{id}/rejeter")
    public ResponseEntity<Evenement> rejeterEvenement(
            @PathVariable Long id,
            @RequestBody RejectRequest request) {
        return ResponseEntity.ok(adminService.rejeterEvenement(id, request.getCommentaire()));
    }

    // ── RESERVATIONS ──
    @GetMapping("/reservations")
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(adminService.getAllReservations());
    }

    @PutMapping("/reservations/{id}/approuver")
    public ResponseEntity<Reservation> approuverReservation(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approuverReservation(id));
    }

    @PutMapping("/reservations/{id}/rejeter")
    public ResponseEntity<Reservation> rejeterReservation(
            @PathVariable Long id,
            @RequestBody RejectRequest request) {
        return ResponseEntity.ok(adminService.rejeterReservation(id, request.getCommentaire()));
    }

    // ── CLUBS ──
    @GetMapping("/clubs")
    public ResponseEntity<List<Club>> getAllClubs() {
        return ResponseEntity.ok(adminService.getAllClubs());
    }

    @PostMapping("/clubs")
    public ResponseEntity<Club> createClub(@RequestBody ClubForm form) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createClub(form));
    }

    @PutMapping("/clubs/{id}/approuver")
    public ResponseEntity<Club> approuverClub(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approuverClub(id));
    }

    @PutMapping("/clubs/{id}/suspendre")
    public ResponseEntity<Club> suspendreClub(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.suspendreClub(id));
    }

    // ── DEMANDES ──
    @GetMapping("/demandes")
    public ResponseEntity<List<DemandeAdmin>> getAllDemandes() {
        return ResponseEntity.ok(adminService.getAllDemandes());
    }

    @PutMapping("/demandes/{id}/approuver")
    public ResponseEntity<DemandeAdmin> approuverDemande(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approuverDemande(id));
    }

    @PutMapping("/demandes/{id}/rejeter")
    public ResponseEntity<DemandeAdmin> rejeterDemande(
            @PathVariable Long id,
            @RequestBody RejectRequest request) {
        return ResponseEntity.ok(adminService.rejeterDemande(id, request.getCommentaire()));
    }
}

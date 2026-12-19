package tn.enicarthage.campushub.admin.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.enicarthage.campushub.admin.dto.ClubForm;
import tn.enicarthage.campushub.admin.dto.UserForm;
import tn.enicarthage.campushub.enseignant.repository.DemandeDocumentRepository;
import tn.enicarthage.campushub.enseignant.repository.ReservationRepository;
import tn.enicarthage.campushub.student.repository.ClubApplicationRepository;
import tn.enicarthage.campushub.student.repository.EventRegistrationRepository;
import java.util.ArrayList;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tn.enicarthage.campushub.admin.dto.AdminStatsDto;
import tn.enicarthage.campushub.admin.model.*;
import tn.enicarthage.campushub.admin.repository.*;
import tn.enicarthage.campushub.enseignant.model.Evenement;
import tn.enicarthage.campushub.enseignant.model.Reservation;
import tn.enicarthage.campushub.enseignant.repository.EvenementRepository;
import tn.enicarthage.campushub.shared.model.Club;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.shared.repository.UserRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private final UserRepository userRepository;
    private final EvenementRepository eventRepository;
    private final AdminReservationRepository reservationRepository;
    private final ClubRepository clubRepository;
    private final DemandeAdminRepository demandeAdminRepository;
    private final ReservationRepository fullReservationRepository;
    private final DemandeDocumentRepository demandeDocumentRepository;
    private final ClubApplicationRepository clubApplicationRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final PasswordEncoder passwordEncoder;

    // ── STATS ──
    public AdminStatsDto getStats() {
        return new AdminStatsDto(
                userRepository.count(),
                eventRepository.count(),
                eventRepository.countByStatut(Evenement.Statut.EN_ATTENTE),
                reservationRepository.countByStatut(Reservation.Statut.EN_ATTENTE),
                demandeAdminRepository.countByStatut(DemandeAdmin.Statut.EN_ATTENTE),
                clubRepository.count()
        );
    }

    // ── USERS ──
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User createUser(UserForm form) {
        String email = normalizeEmail(form.getEmail());
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
        }
        if (form.getPassword() == null || form.getPassword().length() < 8) {
            throw new IllegalArgumentException("Le mot de passe doit contenir au moins 8 caractères.");
        }
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(form.getPassword()));
        applyForm(user, form);
        return userRepository.save(user);
    }

    public User updateUser(Long id, UserForm form) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Utilisateur introuvable"));
        if (form.getEmail() != null) {
            String email = normalizeEmail(form.getEmail());
            if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
            }
            user.setEmail(email);
        }
        if (form.getPassword() != null && !form.getPassword().isBlank()) {
            if (form.getPassword().length() < 8) {
                throw new IllegalArgumentException("Le mot de passe doit contenir au moins 8 caractères.");
            }
            user.setPassword(passwordEncoder.encode(form.getPassword()));
        }
        applyForm(user, form);
        return userRepository.save(user);
    }

    private void applyForm(User user, UserForm form) {
        if (form.getNom() == null || form.getNom().isBlank() || form.getPrenom() == null || form.getPrenom().isBlank()) {
            throw new IllegalArgumentException("Nom et prénom sont obligatoires.");
        }
        if (form.getRoles() == null || form.getRoles().isEmpty()) {
            throw new IllegalArgumentException("Au moins un rôle est requis.");
        }
        user.setNom(form.getNom().trim());
        user.setPrenom(form.getPrenom().trim());
        user.setRoles(new ArrayList<>(form.getRoles().stream().map(User.Role::valueOf).distinct().toList()));
        user.setDepartement(form.getDepartement());
        user.setTelephone(form.getTelephone());
    }

    private static String normalizeEmail(String email) {
        if (email == null || !email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new IllegalArgumentException("Adresse email invalide.");
        }
        return email.trim().toLowerCase();
    }

    /** Deletes a user and everything that points to them (reservations, registrations, requests...). */
    @Transactional
    public void deleteUser(Long id, Long currentAdminId) {
        if (id.equals(currentAdminId)) {
            throw new IllegalArgumentException("Vous ne pouvez pas supprimer votre propre compte.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Utilisateur introuvable"));

        fullReservationRepository.deleteAll(fullReservationRepository.findByEnseignantId(id));
        fullReservationRepository.deleteAll(fullReservationRepository.findByUserId(id));
        demandeDocumentRepository.deleteAll(demandeDocumentRepository.findByDemandeurId(id));
        demandeAdminRepository.deleteAll(demandeAdminRepository.findByStudentId(id));
        clubApplicationRepository.deleteAll(clubApplicationRepository.findByStudentId(id));
        eventRegistrationRepository.deleteAll(eventRegistrationRepository.findByStudentId(id));
        // Events they organised stay, without an organiser
        eventRepository.findByOrganisateurId(id).forEach(e -> e.setOrganisateur(null));
        // A club they led stays, without a leader
        clubRepository.findByHeadId(id).ifPresent(c -> { c.setHeadId(null); c.setResponsable(null); });

        userRepository.delete(user);
    }

    // ── EVENTS ──
    public List<Evenement> getAllEvenements() {
        return eventRepository.findAll();
    }

    public List<Evenement> getPendingEvenements() {
        return eventRepository.findByStatut(Evenement.Statut.EN_ATTENTE);
    }

    // approving an event means it's immediately open for registration.
    // There's no reason to have a separate APPROUVE state that students can't act on.
    public Evenement approuverEvenement(Long id) {
        Evenement event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evenement not found"));
        event.setStatut(Evenement.Statut.OUVERT);  // approved = open
        return eventRepository.save(event);
    }

    public Evenement rejeterEvenement(Long id, String commentaire) {
        Evenement event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evenement not found"));
        event.setStatut(Evenement.Statut.REJETE);
        event.setCommentaireAdmin(commentaire);
        return eventRepository.save(event);
    }

    // ── RESERVATIONS ──
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Reservation approuverReservation(Long id) {
        Reservation r = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
        r.setStatut(Reservation.Statut.APPROUVEE);
        return reservationRepository.save(r);
    }

    public Reservation rejeterReservation(Long id, String commentaire) {
        Reservation r = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
        r.setStatut(Reservation.Statut.REJETEE);
        r.setCommentaireAdmin(commentaire);
        return reservationRepository.save(r);
    }

    // ── CLUBS ──
    public List<Club> getAllClubs() {
        return clubRepository.findAll();
    }

    public Club approuverClub(Long id) {
        Club club = clubRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Club not found"));
        club.setStatut(Club.Statut.ACTIF);
        return clubRepository.save(club);
    }

    public Club suspendreClub(Long id) {
        Club club = clubRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Club not found"));
        club.setStatut(Club.Statut.SUSPENDU);
        return clubRepository.save(club);
    }

    public Club createClub(ClubForm form) {
        if (form.getNom() == null || form.getNom().isBlank()) {
            throw new IllegalArgumentException("Le nom du club est obligatoire.");
        }
        Club club = new Club();
        club.setNom(form.getNom().trim());
        club.setDescription(form.getDescription());
        club.setCategorie(form.getCategorie());
        club.setStatut(Club.Statut.ACTIF); // created by an admin, so already approved
        if (form.getHeadId() != null) {
            User head = userRepository.findById(form.getHeadId())
                    .orElseThrow(() -> new NoSuchElementException("Responsable introuvable"));
            if (!head.getRoles().contains(User.Role.RESPONSABLE_CLUB)) {
                head.getRoles().add(User.Role.RESPONSABLE_CLUB);
                userRepository.save(head);
            }
            club.setHeadId(head.getId());
            club.setResponsable(head.getPrenom() + " " + head.getNom());
            club.setNombreMembres(1);
        }
        return clubRepository.save(club);
    }

    // ── DEMANDES ──
    public List<DemandeAdmin> getAllDemandes() {
        return demandeAdminRepository.findAll();
    }

    public DemandeAdmin approuverDemande(Long id) {
        DemandeAdmin d = demandeAdminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande not found"));
        d.setStatut(DemandeAdmin.Statut.APPROUVE);
        return demandeAdminRepository.save(d);
    }

    public DemandeAdmin rejeterDemande(Long id, String commentaire) {
        DemandeAdmin d = demandeAdminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande not found"));
        d.setStatut(DemandeAdmin.Statut.REJETE);
        d.setCommentaireAdmin(commentaire);
        return demandeAdminRepository.save(d);
    }
}
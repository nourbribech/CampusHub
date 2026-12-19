package tn.enicarthage.campushub.admin.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.enicarthage.campushub.admin.model.DemandeAdmin;
import tn.enicarthage.campushub.admin.repository.DemandeAdminRepository;
import tn.enicarthage.campushub.enseignant.model.Evenement;
import tn.enicarthage.campushub.enseignant.model.Reservation;
import tn.enicarthage.campushub.enseignant.repository.EvenementRepository;
import tn.enicarthage.campushub.enseignant.repository.ReservationRepository;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.shared.repository.UserRepository;
import tn.enicarthage.campushub.student.repository.EventRegistrationRepository;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

/** Figures for the admin Analytics page, computed from the live data. */
@Service
@RequiredArgsConstructor
public class AdminAnalyticsService {

    private final UserRepository userRepository;
    private final EvenementRepository evenementRepository;
    private final ReservationRepository reservationRepository;
    private final DemandeAdminRepository demandeAdminRepository;
    private final EventRegistrationRepository eventRegistrationRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> analytics() {
        List<User> users = userRepository.findAll();
        List<Evenement> events = evenementRepository.findAll();
        List<Reservation> reservations = reservationRepository.findAll();
        List<DemandeAdmin> demandes = demandeAdminRepository.findAll();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalUsers", users.size());
        out.put("totalEvents", events.size());

        // Participation: registrations / capacity of events that have a capacity
        long capacity = events.stream().filter(e -> e.getNbParticipantsMax() != null && e.getNbParticipantsMax() > 0)
                .mapToLong(Evenement::getNbParticipantsMax).sum();
        long registrations = eventRegistrationRepository.count();
        out.put("totalRegistrations", registrations);
        out.put("participationRate", capacity == 0 ? 0 : Math.round(100.0 * registrations / capacity));

        out.put("demandesTraitees", demandes.stream().filter(d -> d.getStatut() != DemandeAdmin.Statut.EN_ATTENTE).count());
        out.put("demandesTotal", demandes.size());

        // Events per month (by start date), last 6 months including the current one
        YearMonth now = YearMonth.now();
        List<Map<String, Object>> byMonth = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth m = now.minusMonths(i);
            long count = events.stream().filter(e -> e.getDateDebut() != null && YearMonth.from(e.getDateDebut()).equals(m)).count();
            byMonth.add(Map.of("month", m.getMonth().getDisplayName(TextStyle.SHORT, Locale.FRENCH), "count", count));
        }
        out.put("eventsByMonth", byMonth);

        Map<String, Long> byRole = new LinkedHashMap<>();
        for (User.Role r : User.Role.values()) {
            byRole.put(r.name(), users.stream().filter(u -> u.getRoles().contains(r)).count());
        }
        out.put("usersByRole", byRole);

        // Recent activity: newest items across users, events, reservations and requests
        List<Map<String, Object>> activity = new ArrayList<>();
        users.forEach(u -> add(activity, u.getCreatedAt(), "👤", "Nouvel utilisateur", u.getPrenom() + " " + u.getNom()));
        events.forEach(e -> add(activity, e.getCreatedAt(), "📅", "Événement " + label(e.getStatut().name()), e.getTitre()));
        reservations.forEach(r -> add(activity, r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt(), "🏫",
                "Réservation " + label(r.getStatut().name()), r.getSalle().getNom() + " — " + r.getEnseignant().getPrenom() + " " + r.getEnseignant().getNom()));
        demandes.forEach(d -> add(activity, d.getSubmittedAt(), "📋", "Demande " + label(d.getStatut().name()), d.getType().name()));
        activity.sort(Comparator.comparing((Map<String, Object> a) -> (LocalDateTime) a.get("date")).reversed());
        out.put("recentActivity", activity.stream().limit(8).toList());
        return out;
    }

    private static void add(List<Map<String, Object>> list, LocalDateTime date, String icon, String action, String detail) {
        if (date == null) return;
        list.add(Map.of("date", date, "icon", icon, "action", action, "detail", detail == null ? "" : detail));
    }

    private static String label(String statut) {
        return switch (statut) {
            case "EN_ATTENTE" -> "en attente";
            case "APPROUVE", "APPROUVEE", "OUVERT" -> "approuvé(e)";
            case "REJETE", "REJETEE" -> "rejeté(e)";
            default -> statut.toLowerCase().replace('_', ' ');
        };
    }
}

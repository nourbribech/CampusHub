package tn.enicarthage.campushub.shared.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** Message broadcast by an admin to a group of users. */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
public class Notification {

    public enum Cible { TOUS, ETUDIANTS, ENSEIGNANTS, CLUBS }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titre;

    @Column(nullable = false, length = 2000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Cible cible = Cible.TOUS;

    /** Number of users the notification was addressed to when it was sent. */
    private long destinataires;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    /** Whether a user with these roles is targeted. */
    public boolean isFor(User user) {
        var roles = user.getRoles();
        return switch (cible) {
            case TOUS -> true;
            case ETUDIANTS -> roles.contains(User.Role.ETUDIANT);
            case ENSEIGNANTS -> roles.contains(User.Role.ENSEIGNANT);
            case CLUBS -> roles.contains(User.Role.RESPONSABLE_CLUB);
        };
    }
}

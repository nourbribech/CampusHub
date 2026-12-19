package tn.enicarthage.campushub.enseignant.dto;

import lombok.Data;
import java.time.LocalDateTime;


@Data
public class EvenementDto {
    private Long id;
    private String titre;
    private String description;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String lieu;
    private Integer nbParticipantsMax;
    private String statut;
    private OrganisateurDto organisateur; // ✅ nested, matches frontend
    private String imageUrl;
    private LocalDateTime createdAt;
    private Integer registeredCount;
    @Data
    public static class OrganisateurDto {
        private Long id;
        private String nom;
        private String prenom;
    }

}

package tn.enicarthage.campushub.enseignant.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import tn.enicarthage.campushub.enseignant.dto.EvenementDto;
import tn.enicarthage.campushub.enseignant.model.Evenement;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.enseignant.service.EvenementService;
import tn.enicarthage.campushub.shared.service.UserService;

import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/evenements")
@RequiredArgsConstructor
@Slf4j
public class EvenementController {

    private final EvenementService evenementService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<EvenementDto>> getAllEvenements() {
        log.info("GET /api/v1/evenements");
        List<Evenement> evenements = evenementService.getAllEvenements();
        return ResponseEntity.ok(evenements.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @GetMapping("/a-venir")
    public ResponseEntity<List<EvenementDto>> getEvenementsAVenir() {
        log.info("GET /api/v1/evenements/a-venir");
        List<Evenement> evenements = evenementService.getEvenementsAVenir();
        return ResponseEntity.ok(evenements.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EvenementDto> getEvenementById(@PathVariable Long id) {
        log.info("GET /api/v1/evenements/{}", id);
        return evenementService.getEvenementById(id)
                .map(e -> ResponseEntity.ok(convertToDto(e)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<EvenementDto> createEvenement(@RequestBody EvenementDto dto,
                                                        @AuthenticationPrincipal User organisateur) {
        log.info("POST /api/v1/evenements");
        if (dto.getTitre() == null || dto.getTitre().isBlank() || dto.getDateDebut() == null || dto.getDateFin() == null) {
            throw new IllegalArgumentException("Titre, date de début et date de fin sont obligatoires.");
        }
        if (!dto.getDateFin().isAfter(dto.getDateDebut())) {
            throw new IllegalArgumentException("La date de fin doit être après la date de début.");
        }

        Evenement evenement = new Evenement();
        evenement.setTitre(dto.getTitre());
        evenement.setDescription(dto.getDescription());
        evenement.setDateDebut(dto.getDateDebut());
        evenement.setDateFin(dto.getDateFin());
        evenement.setLieu(dto.getLieu());
        evenement.setNbParticipantsMax(dto.getNbParticipantsMax());
        evenement.setOrganisateur(organisateur);
        evenement.setImageUrl(dto.getImageUrl());
        evenement.setStatut(Evenement.Statut.EN_ATTENTE); // validated by an admin

        Evenement saved = evenementService.createEvenement(evenement);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDto(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EvenementDto> updateEvenement(@PathVariable Long id, @RequestBody EvenementDto dto,
                                                        @AuthenticationPrincipal User current) {
        log.info("PUT /api/v1/evenements/{}", id);
        Evenement existing = ownedEvent(id, current);

        Evenement details = new Evenement();
        details.setTitre(dto.getTitre());
        details.setDescription(dto.getDescription());
        details.setDateDebut(dto.getDateDebut());
        details.setDateFin(dto.getDateFin());
        details.setLieu(dto.getLieu());
        details.setNbParticipantsMax(dto.getNbParticipantsMax());
        // Only an admin changes the status (approve/reject); organisers may only cancel.
        Evenement.Statut requested = dto.getStatut() == null ? existing.getStatut() : Evenement.Statut.valueOf(dto.getStatut());
        boolean admin = current.getRoles().contains(User.Role.ADMIN);
        details.setStatut(admin || requested == Evenement.Statut.ANNULE ? requested : existing.getStatut());
        details.setImageUrl(dto.getImageUrl());

        Evenement updated = evenementService.updateEvenement(id, details);
        return ResponseEntity.ok(convertToDto(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvenement(@PathVariable Long id, @AuthenticationPrincipal User current) {
        log.info("DELETE /api/v1/evenements/{}", id);
        ownedEvent(id, current);
        evenementService.deleteEvenement(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/mine")
    public ResponseEntity<List<EvenementDto>> getMine(@AuthenticationPrincipal User current) {
        return ResponseEntity.ok(evenementService.getAllEvenements().stream()
                .filter(e -> e.getOrganisateur() != null && e.getOrganisateur().getId().equals(current.getId()))
                .map(this::convertToDto).collect(Collectors.toList()));
    }

    private Evenement ownedEvent(Long id, User current) {
        Evenement e = evenementService.getEvenementById(id)
                .orElseThrow(() -> new NoSuchElementException("Événement non trouvé"));
        boolean admin = current.getRoles().contains(User.Role.ADMIN);
        boolean owner = e.getOrganisateur() != null && e.getOrganisateur().getId().equals(current.getId());
        if (!admin && !owner) throw new AccessDeniedException("Vous n'êtes pas l'organisateur de cet événement.");
        return e;
    }

    private EvenementDto convertToDto(Evenement e) {
        EvenementDto dto = new EvenementDto();
        dto.setId(e.getId());                        // ✅ was .toString(), now Long
        dto.setTitre(e.getTitre());
        dto.setDescription(e.getDescription());
        dto.setDateDebut(e.getDateDebut());
        dto.setDateFin(e.getDateFin());
        dto.setLieu(e.getLieu());
        dto.setNbParticipantsMax(e.getNbParticipantsMax());
        dto.setStatut(e.getStatut().name());
        dto.setImageUrl(e.getImageUrl());
        dto.setCreatedAt(e.getCreatedAt());

        // ✅ was: dto.setOrganisateurId(e.getOrganisateur().getId().toString())
        if (e.getOrganisateur() != null) {
            EvenementDto.OrganisateurDto org = new EvenementDto.OrganisateurDto();
            org.setId(e.getOrganisateur().getId());
            org.setNom(e.getOrganisateur().getNom());
            org.setPrenom(e.getOrganisateur().getPrenom());
            dto.setOrganisateur(org);
        }

        return dto;
    }
}

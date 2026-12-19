package tn.enicarthage.campushub.enseignant.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import tn.enicarthage.campushub.enseignant.dto.DemandeDocumentDto;
import tn.enicarthage.campushub.enseignant.model.DemandeDocument;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.enseignant.service.DemandeDocumentService;
import tn.enicarthage.campushub.shared.service.UserService;

import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/demandes-documents")
@RequiredArgsConstructor
@Slf4j
public class DemandeDocumentController {

    private final DemandeDocumentService demandeDocumentService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<DemandeDocumentDto>> getAllDemandes() {
        log.info("GET /api/v1/demandes-documents");
        List<DemandeDocument> demandes = demandeDocumentService.getAllDemandes();
        return ResponseEntity.ok(demandes.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @GetMapping("/me")
    public ResponseEntity<List<DemandeDocumentDto>> getMesDemandes(@AuthenticationPrincipal User etudiant) {
        log.info("GET /api/v1/demandes-documents/me");

        List<DemandeDocument> demandes = demandeDocumentService.getDemandesByEtudiant(etudiant.getId());
        return ResponseEntity.ok(demandes.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<DemandeDocumentDto> creerDemande(@RequestBody DemandeDocumentDto dto,
                                                           @AuthenticationPrincipal User etudiant) {
        log.info("POST /api/v1/demandes-documents");

        DemandeDocument demande = new DemandeDocument();
        demande.setTypeDocument(DemandeDocument.TypeDocument.valueOf(dto.getTypeDocument()));
        demande.setDemandeur(etudiant);

        DemandeDocument saved = demandeDocumentService.createDemande(demande);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDto(saved));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<DemandeDocumentDto> updateStatut(
            @PathVariable Long id,
            @RequestParam DemandeDocument.Statut statut,
            @RequestParam(required = false) String commentaire) {
        log.info("PATCH /api/v1/demandes-documents/{}/statut", id);

        DemandeDocument updated = demandeDocumentService.updateStatut(id, statut, commentaire);
        return ResponseEntity.ok(convertToDto(updated));
    }

    private DemandeDocumentDto convertToDto(DemandeDocument d) {
        DemandeDocumentDto dto = new DemandeDocumentDto();
        dto.setId(d.getId().toString());
        dto.setTypeDocument(d.getTypeDocument().name());
        dto.setDemandeurId(d.getDemandeur().getId().toString());
        dto.setDemandeurNom(d.getDemandeur().getPrenom() + " " + d.getDemandeur().getNom());
        dto.setDateDemande(d.getDateDemande());
        dto.setStatut(d.getStatut().name());
        dto.setCommentaireAdmin(d.getCommentaireAdmin());
        return dto;
    }
}

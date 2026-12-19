package tn.enicarthage.campushub.student.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.enicarthage.campushub.enseignant.model.DemandeDocument;
import tn.enicarthage.campushub.enseignant.model.Evenement;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.student.service.StudentService;

import java.util.List;

/**
 * Controller dédié au domaine Étudiant — Binôme 2
 * Endpoints :
 * GET /api/v1/student/profile
 * GET /api/v1/student/evenements
 * POST /api/v1/student/demandes
 * GET /api/v1/student/demandes   (all endpoints act on the logged-in student)
 */
@RestController
@RequestMapping("/api/v1/student")
@RequiredArgsConstructor
@Slf4j
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(@AuthenticationPrincipal User current) {
        return studentService.getStudentProfile(current.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/evenements")
    public ResponseEntity<List<Evenement>> getEvenementsDisponibles() {
        return ResponseEntity.ok(studentService.getEvenementsDisponibles());
    }

    @PostMapping("/demandes")
    public ResponseEntity<DemandeDocument> soumettreDemandeDocument(
            @AuthenticationPrincipal User current,
            @RequestParam DemandeDocument.TypeDocument type) {
        return ResponseEntity.ok(studentService.soumettreDemandeDocument(current.getId(), type));
    }

    @GetMapping("/demandes")
    public ResponseEntity<List<DemandeDocument>> getMesDemandes(@AuthenticationPrincipal User current) {
        return ResponseEntity.ok(studentService.getMesDemandes(current.getId()));
    }
}
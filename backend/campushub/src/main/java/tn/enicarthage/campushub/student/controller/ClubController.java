package tn.enicarthage.campushub.student.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tn.enicarthage.campushub.shared.model.Club;
import tn.enicarthage.campushub.student.records.ApplyRequest;
import tn.enicarthage.campushub.student.service.ClubService;
import tn.enicarthage.campushub.student.model.ClubApplication;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/clubs")
@RequiredArgsConstructor
public class ClubController {

    private final ClubService clubService;

    // ─── REGULAR STUDENT ───────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<Club>> getAllClubs() {
        return ResponseEntity.ok(clubService.getActiveClubs());
    }

    @GetMapping("/active")
    public ResponseEntity<List<Club>> getActiveClubs() {
        return ResponseEntity.ok(clubService.getActiveClubs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Club> getClub(@PathVariable Long id) {
        return ResponseEntity.ok(clubService.getClub(id));
    }

    @PostMapping("/{id}/apply")
    public ResponseEntity<String> apply(@PathVariable Long id, @RequestBody ApplyRequest body) {
        return ResponseEntity.ok(clubService.applyToClub(id, body.motivation()));
    }

    @GetMapping("/my-applications")
    public ResponseEntity<List<ClubApplication>> myApplications() {
        return ResponseEntity.ok(clubService.getMyApplications());
    }

    // ─── CLUB HEAD ─────────────────────────────────────────────

    @GetMapping("/{id}/applications")
    public ResponseEntity<List<ClubApplication>> clubApplications(@PathVariable Long id) {
        return ResponseEntity.ok(clubService.getApplicationsForMyClub(id));
    }

    @PatchMapping("/applications/{applicationId}")
    public ResponseEntity<ClubApplication> review(
            @PathVariable Long applicationId,
            @RequestParam String decision) {
        return ResponseEntity.ok(clubService.reviewApplication(applicationId, decision));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Club> updateClub(@PathVariable Long id, @RequestBody Club club) {
        return ResponseEntity.ok(clubService.updateClub(id, club));
    }
    @DeleteMapping("/{id}/apply")
    public ResponseEntity<String> withdraw(@PathVariable Long id) {
        return ResponseEntity.ok(clubService.withdrawApplication(id));
    }
    @GetMapping("/my-club")
    public ResponseEntity<Club> getMyClub() {
        return ResponseEntity.ok(clubService.getMyClub());
    }
    @GetMapping("/debug-auth")
    public ResponseEntity<?> debugAuth(Authentication authentication) {
        if (authentication == null) return ResponseEntity.ok("No authentication");
        return ResponseEntity.ok(Map.of(
                "name", authentication.getName(),
                "authorities", authentication.getAuthorities().toString(),
                "class", authentication.getClass().getSimpleName()
        ));
    }
}
package tn.enicarthage.campushub.shared.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.shared.repository.UserRepository;

import java.util.Map;

/**
 * Profile of the logged-in user (any role).
 * Originally written by Yassmin on yassmin-backend; ported to the merged layout.
 */
@RestController
@RequestMapping("/api/v1/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<User> getProfile(@AuthenticationPrincipal User principal) {
        return ResponseEntity.ok(reload(principal));
    }

    /** Updates nom, prenom, telephone, departement. The email is the login (and JWT subject), so it is not editable here. */
    @PutMapping
    public ResponseEntity<User> updateProfile(@AuthenticationPrincipal User principal,
                                              @RequestBody Map<String, String> body) {
        User user = reload(principal);
        if (hasText(body.get("prenom"))) user.setPrenom(body.get("prenom").trim());
        if (hasText(body.get("nom"))) user.setNom(body.get("nom").trim());
        if (body.containsKey("telephone")) user.setTelephone(body.get("telephone"));
        if (body.containsKey("departement")) user.setDepartement(body.get("departement"));
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(@AuthenticationPrincipal User principal,
                                                              @RequestBody Map<String, String> body) {
        User user = reload(principal);
        String current = body.get("current");
        String next = body.get("new");
        if (current == null || !passwordEncoder.matches(current, user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mot de passe actuel incorrect"));
        }
        if (next == null || next.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Le nouveau mot de passe doit contenir au moins 8 caractères"));
        }
        user.setPassword(passwordEncoder.encode(next));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Mot de passe mis à jour avec succès"));
    }

    private User reload(User principal) {
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalStateException("Utilisateur introuvable"));
    }

    private static boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
}

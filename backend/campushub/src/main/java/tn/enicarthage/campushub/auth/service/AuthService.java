package tn.enicarthage.campushub.auth.service;


import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import tn.enicarthage.campushub.auth.dto.AuthResponse;
import tn.enicarthage.campushub.auth.dto.LoginRequest;
import tn.enicarthage.campushub.auth.dto.RegisterRequest;
import tn.enicarthage.campushub.auth.dto.UserDto;
import tn.enicarthage.campushub.auth.security.JwtService;
import tn.enicarthage.campushub.shared.model.User;
import tn.enicarthage.campushub.shared.repository.UserRepository;
import tn.enicarthage.campushub.shared.service.MailService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    static final int MIN_PASSWORD = 8;

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;

    @Value("${app.frontend-url:http://localhost:4200}")
    private String frontendUrl;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        return toResponse((User) authentication.getPrincipal());
    }

    public AuthResponse register(RegisterRequest request) {
        if (isBlank(request.getNom()) || isBlank(request.getPrenom())) {
            throw new IllegalArgumentException("Nom et prénom sont obligatoires.");
        }
        String email = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase();
        if (!EMAIL.matcher(email).matches()) {
            throw new IllegalArgumentException("Adresse email invalide.");
        }
        checkPassword(request.getPassword());
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
        }

        User user = new User();
        user.setNom(request.getNom().trim());
        user.setPrenom(request.getPrenom().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartement(request.getDepartement());
        user.setRoles(new java.util.ArrayList<>(List.of(User.Role.ETUDIANT))); // never trust a role sent by the client
        return toResponse(userRepository.save(user));
    }

    public void requestPasswordReset(String email) {
        if (email == null) return;
        userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
            user.setResetToken(UUID.randomUUID().toString());
            user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
            userRepository.save(user);
            mailService.sendPasswordReset(user.getEmail(), user.getPrenom(),
                    frontendUrl + "/auth/reset-password?token=" + user.getResetToken());
        });
    }

    public void resetPassword(String token, String newPassword) {
        if (isBlank(token)) throw new IllegalArgumentException("Lien de réinitialisation invalide.");
        checkPassword(newPassword);
        User user = userRepository.findByResetToken(token)
                .filter(u -> u.getResetTokenExpiry() != null && u.getResetTokenExpiry().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new IllegalArgumentException("Lien de réinitialisation invalide ou expiré."));
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    private AuthResponse toResponse(User user) {
        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .email(user.getEmail())
                .roles(user.getRoles().stream().map(Enum::name).toList())
                .avatar(user.getAvatar())
                .departement(user.getDepartement())
                .build();
        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .user(userDto)
                .build();
    }

    static void checkPassword(String password) {
        if (password == null || password.length() < MIN_PASSWORD) {
            throw new IllegalArgumentException("Le mot de passe doit contenir au moins " + MIN_PASSWORD + " caractères.");
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}

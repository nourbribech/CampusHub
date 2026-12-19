package tn.enicarthage.campushub.shared.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;

/**
 * Sends application emails.
 *
 * Spring Boot only creates a {@link JavaMailSender} when {@code spring.mail.host} is set. Without it
 * (local dev, H2 profile) the message is written to the log instead, so the app works with no SMTP.
 *
 * Sending is asynchronous: the HTTP response doesn't wait for the SMTP server, and the
 * forgot-password endpoint answers in the same time whether or not the email exists.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {

    private final ObjectProvider<JavaMailSender> mailSender;

    @Value("${app.mail.from:CampusHub <no-reply@enicarthage.tn>}")
    private String from;

    @Async
    public void sendPasswordReset(String to, String prenom, String link) {
        String name = HtmlUtils.htmlEscape(prenom == null ? "" : prenom);
        String html = """
                <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1f2937">
                  <h2 style="color:#003f87">CampusHub — ENICarthage</h2>
                  <p>Bonjour %s,</p>
                  <p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous
                     (le lien est valable <strong>1 heure</strong>) :</p>
                  <p style="text-align:center;margin:28px 0">
                    <a href="%s" style="background:#003f87;color:#fff;padding:12px 24px;border-radius:8px;
                       text-decoration:none;font-weight:bold">Réinitialiser mon mot de passe</a>
                  </p>
                  <p style="font-size:13px;color:#6b7280">Si le bouton ne fonctionne pas, copiez ce lien :<br>%s</p>
                  <p style="font-size:13px;color:#6b7280">Si vous n'êtes pas à l'origine de cette demande,
                     ignorez cet email : votre mot de passe reste inchangé.</p>
                </div>
                """.formatted(name, link, link);
        String text = "Bonjour " + (prenom == null ? "" : prenom) + ",\n\n"
                + "Pour réinitialiser votre mot de passe CampusHub (lien valable 1 heure) :\n" + link + "\n\n"
                + "Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.";
        send(to, "Réinitialisation de votre mot de passe CampusHub", text, html);
    }

    private void send(String to, String subject, String text, String html) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.info("[mail disabled — set spring.mail.host to send] To: {} | {}\n{}", to, subject, text);
            return;
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(text, html);
            sender.send(message);
            log.info("Email '{}' sent to {}", subject, to);
        } catch (MessagingException | MailException e) {
            // Never surface SMTP problems to the caller (it would reveal whether the account exists)
            log.error("Could not send email '{}' to {}: {}", subject, to, e.getMessage());
        }
    }
}

package tn.enicarthage.campushub;

import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import java.io.ByteArrayOutputStream;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Full forgot-password flow with an SMTP sender in place (mocked: the message is captured, not sent). */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext
class PasswordResetEmailTest {

    @Autowired MockMvc mvc;
    @MockBean JavaMailSender mailSender;

    @Test
    void resetLinkIsEmailedAndWorks() throws Exception {
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));

        mvc.perform(post("/api/v1/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"Ahmed.BenAli@enicarthage.tn\"}"))
                .andExpect(status().isOk());

        ArgumentCaptor<MimeMessage> sent = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, timeout(5000)).send(sent.capture());
        MimeMessage message = sent.getValue();
        assertThat(message.getAllRecipients()[0].toString()).isEqualTo("ahmed.benali@enicarthage.tn");
        assertThat(message.getSubject()).contains("Réinitialisation");

        ByteArrayOutputStream raw = new ByteArrayOutputStream();
        message.writeTo(raw);
        String body = raw.toString().replace("=\r\n", "").replace("=3D", "=");
        Matcher m = Pattern.compile("reset-password\\?token=([0-9a-f-]{36})").matcher(body);
        assertThat(m.find()).as("email contains the reset link").isTrue();

        mvc.perform(post("/api/v1/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + m.group(1) + "\",\"password\":\"nouveauMdp1\"}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ahmed.benali@enicarthage.tn\",\"password\":\"nouveauMdp1\"}"))
                .andExpect(status().isOk());
        // the token is single-use
        mvc.perform(post("/api/v1/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + m.group(1) + "\",\"password\":\"autreMdp22\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownEmailSendsNothingButStillAnswers200() throws Exception {
        mvc.perform(post("/api/v1/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"personne@enicarthage.tn\"}"))
                .andExpect(status().isOk());
        Thread.sleep(500);
        verify(mailSender, never()).send(any(MimeMessage.class));
    }
}

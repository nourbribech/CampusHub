package tn.enicarthage.campushub;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * End-to-end API tests against an in-memory H2 database seeded by DataInitializer
 * (see src/test/resources/application.properties). They never touch the Neon database.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ApiSecurityAndFlowsTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String login(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("token").asText();
    }

    private String admin() throws Exception { return login("admin@enicarthage.tn", "admin123"); }
    private String student() throws Exception { return login("ahmed.benali@enicarthage.tn", "etudiant123"); }
    private String teacher(String email) throws Exception { return login(email, "enseignant123"); }

    private static MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b, String token) {
        return b.header("Authorization", "Bearer " + token);
    }

    private static MockHttpServletRequestBuilder jsonBody(MockHttpServletRequestBuilder b, String body) {
        return b.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    @Test
    void wrongPasswordIs401WithMessage() throws Exception {
        mvc.perform(jsonBody(post("/api/v1/auth/login"), "{\"email\":\"admin@enicarthage.tn\",\"password\":\"nope-nope\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void missingOrBadTokenIs401AndWrongRoleIs403() throws Exception {
        mvc.perform(get("/api/v1/admin/users")).andExpect(status().isUnauthorized());
        mvc.perform(auth(get("/api/v1/admin/users"), "not.a.jwt")).andExpect(status().isUnauthorized());
        mvc.perform(auth(get("/api/v1/admin/users"), student())).andExpect(status().isForbidden());
    }

    @Test
    void adminUserListNeverContainsPasswords() throws Exception {
        String body = mvc.perform(auth(get("/api/v1/admin/users"), admin()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(body).contains("admin@enicarthage.tn").doesNotContain("password").doesNotContain("$2a$");
    }

    @Test
    void adminEndpointsSerialize() throws Exception {
        String token = admin();
        for (String p : new String[]{"/stats", "/events", "/events/pending", "/reservations", "/clubs", "/demandes"}) {
            mvc.perform(auth(get("/api/v1/admin" + p), token)).andExpect(status().isOk());
        }
    }

    @Test
    void registerCreatesStudentOnlyAndRejectsDuplicates() throws Exception {
        String req = "{\"nom\":\"Test\",\"prenom\":\"New\",\"email\":\"New.User@Example.com\",\"password\":\"password1\",\"role\":\"ADMIN\"}";
        mvc.perform(jsonBody(post("/api/v1/auth/register"), req))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.user.roles[0]").value("ETUDIANT"))
                .andExpect(jsonPath("$.user.roles.length()").value(1));
        mvc.perform(jsonBody(post("/api/v1/auth/register"), req)).andExpect(status().isConflict());
        login("new.user@example.com", "password1");
        mvc.perform(jsonBody(post("/api/v1/auth/register"), "{\"nom\":\"a\",\"prenom\":\"b\",\"email\":\"x@y.z\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void passwordResetWithBadTokenFails() throws Exception {
        mvc.perform(jsonBody(post("/api/v1/auth/forgot-password"), "{\"email\":\"unknown@nowhere.tn\"}"))
                .andExpect(status().isOk());
        mvc.perform(jsonBody(post("/api/v1/auth/reset-password"), "{\"token\":\"bogus\",\"password\":\"whatever123\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminCanCreateEditAndDeleteUserWithLinkedData() throws Exception {
        String token = admin();
        String created = mvc.perform(auth(jsonBody(post("/api/v1/admin/users"),
                        "{\"nom\":\"Prof\",\"prenom\":\"Nouveau\",\"email\":\"prof.nouveau@enicarthage.tn\",\"password\":\"secret123\",\"roles\":[\"ENSEIGNANT\"]}"), token))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(auth(jsonBody(put("/api/v1/admin/users/" + id),
                        "{\"nom\":\"Prof\",\"prenom\":\"Renamed\",\"email\":\"prof.nouveau@enicarthage.tn\",\"roles\":[\"ENSEIGNANT\",\"ADMIN\"]}"), token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.prenom").value("Renamed"))
                .andExpect(jsonPath("$.roles.length()").value(2));

        // give them a reservation so the delete has to clean up linked rows
        mvc.perform(auth(jsonBody(post("/api/v1/reservations"),
                        "{\"salleId\":\"3\",\"dateDebut\":\"2030-01-10T08:00:00\",\"dateFin\":\"2030-01-10T10:00:00\",\"motif\":\"Cours\",\"nombreParticipants\":5}"), loginAs("prof.nouveau@enicarthage.tn", "secret123")))
                .andExpect(status().isCreated());

        mvc.perform(auth(delete("/api/v1/admin/users/" + id), token)).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/api/v1/admin/users/" + id), token)).andExpect(status().isNotFound());
    }

    private String loginAs(String email, String password) throws Exception { return login(email, password); }

    @Test
    void reservationsBelongToTheLoggedInTeacher() throws Exception {
        String jean = teacher("jean.dupont@enicarthage.tn");
        String sarra = teacher("sarra.bensalah@enicarthage.tn");

        String created = mvc.perform(auth(jsonBody(post("/api/v1/reservations"),
                        "{\"salleId\":\"4\",\"dateDebut\":\"2030-02-01T08:00:00\",\"dateFin\":\"2030-02-01T10:00:00\",\"motif\":\"TD\",\"nombreParticipants\":10}"), sarra))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode r = json.readTree(created);
        String id = r.get("id").asText();

        String sarraMe = mvc.perform(auth(get("/api/v1/reservations/me"), sarra)).andReturn().getResponse().getContentAsString();
        String jeanMe = mvc.perform(auth(get("/api/v1/reservations/me"), jean)).andReturn().getResponse().getContentAsString();
        assertThat(sarraMe).contains("\"id\":\"" + id + "\"");
        assertThat(jeanMe).doesNotContain("\"id\":\"" + id + "\"");

        // someone else's reservation can't be deleted
        mvc.perform(auth(delete("/api/v1/reservations/" + id), jean)).andExpect(status().isForbidden());

        // overlapping slot in the same room is refused with a 400 + message, back-to-back is fine
        mvc.perform(auth(jsonBody(post("/api/v1/reservations"),
                        "{\"salleId\":\"4\",\"dateDebut\":\"2030-02-01T09:00:00\",\"dateFin\":\"2030-02-01T11:00:00\",\"motif\":\"X\",\"nombreParticipants\":5}"), jean))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(auth(jsonBody(post("/api/v1/reservations"),
                        "{\"salleId\":\"4\",\"dateDebut\":\"2030-02-01T10:00:00\",\"dateFin\":\"2030-02-01T11:00:00\",\"motif\":\"X\",\"nombreParticipants\":5}"), jean))
                .andExpect(status().isCreated());

        mvc.perform(auth(delete("/api/v1/reservations/" + id), sarra)).andExpect(status().isNoContent());
    }

    @Test
    void teacherEventsArePendingAndOrganiserCannotSelfApprove() throws Exception {
        String jean = teacher("jean.dupont@enicarthage.tn");
        String created = mvc.perform(auth(jsonBody(post("/api/v1/evenements"),
                        "{\"titre\":\"Séminaire\",\"description\":\"d\",\"dateDebut\":\"2030-03-01T09:00:00\",\"dateFin\":\"2030-03-01T12:00:00\",\"lieu\":\"Amphi\",\"nbParticipantsMax\":50}"), jean))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.statut").value("EN_ATTENTE"))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(auth(jsonBody(put("/api/v1/evenements/" + id),
                        "{\"titre\":\"Séminaire\",\"dateDebut\":\"2030-03-01T09:00:00\",\"dateFin\":\"2030-03-01T12:00:00\",\"statut\":\"OUVERT\"}"), jean))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("EN_ATTENTE"));

        mvc.perform(auth(delete("/api/v1/evenements/" + id), teacher("sarra.bensalah@enicarthage.tn")))
                .andExpect(status().isForbidden());
        mvc.perform(auth(put("/api/v1/admin/events/" + id + "/approuver"), admin()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.statut").value("OUVERT"));
    }

    @Test
    void teacherCanSubmitAdminRequestAndProfileWorks() throws Exception {
        String jean = teacher("jean.dupont@enicarthage.tn");
        mvc.perform(auth(jsonBody(post("/api/v1/requests"), "{\"type\":\"PAYSLIP\",\"message\":\"Fiche de paie mars\"}"), jean))
                .andExpect(status().isOk());
        mvc.perform(auth(get("/api/v1/requests/my"), jean))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));

        mvc.perform(auth(jsonBody(put("/api/v1/profile"), "{\"telephone\":\"+216 20 000 000\"}"), jean))
                .andExpect(status().isOk()).andExpect(jsonPath("$.telephone").value("+216 20 000 000"));
        mvc.perform(auth(jsonBody(put("/api/v1/profile/password"), "{\"current\":\"wrong-pass\",\"new\":\"newpass123\"}"), jean))
                .andExpect(status().isBadRequest());
        mvc.perform(auth(jsonBody(put("/api/v1/profile/password"), "{\"current\":\"enseignant123\",\"new\":\"newpass123\"}"), jean))
                .andExpect(status().isOk());
        login("jean.dupont@enicarthage.tn", "newpass123");
    }

    @Test
    void adminCanCreateClubWithLeader() throws Exception {
        mvc.perform(auth(jsonBody(post("/api/v1/admin/clubs"),
                        "{\"nom\":\"Club Test\",\"categorie\":\"Tech\",\"headId\":7}"), admin()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.statut").value("ACTIF"))
                .andExpect(jsonPath("$.headId").value(7));
    }

    @Test
    void notificationsReachOnlyTheTargetedRoleAndAnalyticsWork() throws Exception {
        mvc.perform(auth(jsonBody(post("/api/v1/admin/notifications"),
                        "{\"titre\":\"Réunion\",\"message\":\"Conseil pédagogique\",\"cible\":\"ENSEIGNANTS\"}"), admin()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.destinataires").value(4));
        mvc.perform(auth(get("/api/v1/notifications"), teacher("jean.dupont@enicarthage.tn")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(auth(get("/api/v1/notifications"), student()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(auth(get("/api/v1/admin/analytics"), admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.eventsByMonth.length()").value(6))
                .andExpect(jsonPath("$.usersByRole.ADMIN").value(1))
                .andExpect(jsonPath("$.recentActivity").isArray());
    }

    @Test
    void studentEndpointsActOnTheLoggedInStudent() throws Exception {
        mvc.perform(auth(get("/api/v1/student/profile"), student()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("ahmed.benali@enicarthage.tn"));
        // teachers can't read everyone's document requests any more
        mvc.perform(auth(get("/api/v1/demandes-documents"), teacher("jean.dupont@enicarthage.tn")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/test/hello")).andExpect(status().isUnauthorized());
    }
}

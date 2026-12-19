package tn.enicarthage.campushub.admin.dto;

import lombok.Data;

import java.util.List;

/** Body of POST/PUT /api/v1/admin/users. On update, a blank password keeps the current one. */
@Data
public class UserForm {
    private String nom;
    private String prenom;
    private String email;
    private String password;
    private List<String> roles;
    private String departement;
    private String telephone;
}

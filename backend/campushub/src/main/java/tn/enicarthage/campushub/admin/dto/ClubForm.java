package tn.enicarthage.campushub.admin.dto;

import lombok.Data;

/** Body of POST /api/v1/admin/clubs. headId = user id of the club leader (optional). */
@Data
public class ClubForm {
    private String nom;
    private String description;
    private String categorie;
    private Long headId;
}

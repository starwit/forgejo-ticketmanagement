package de.starwit.service.forgejo;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * User as delivered by the Forgejo API (only the fields we need).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ForgejoUser(String login, String username) {

    /** Forgejo sends "login", some older Gitea versions "username". */
    public String name() {
        if (login != null && !login.isBlank()) {
            return login;
        }
        return username;
    }
}

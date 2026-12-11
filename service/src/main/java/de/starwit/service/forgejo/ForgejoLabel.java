package de.starwit.service.forgejo;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Label as delivered by the Forgejo API.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ForgejoLabel(Long id, String name, String color) {
}

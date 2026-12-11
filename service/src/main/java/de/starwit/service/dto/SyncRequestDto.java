package de.starwit.service.dto;

/**
 * Optional parameters of a synchronisation.
 *
 * @param accessToken   token used for this synchronisation instead of the
 *                      stored one
 * @param rememberToken store the given token for later synchronisations
 */
public record SyncRequestDto(String accessToken, Boolean rememberToken) {
}

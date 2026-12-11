package de.starwit.persistence.entity;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * A Forgejo repository (e.g. on Codeberg) whose milestones and issues are
 * mirrored into this application.
 */
@Entity
@Table(name = "forgejo_repository")
public class RepositoryEntity extends AbstractEntity<Long> {

    @NotBlank
    @Size(max = 255)
    @Pattern(regexp = "^https?://[^\\s/]+(/[^\\s]*)?$", message = "must be an http(s) URL")
    @Column(name = "instance_url", nullable = false)
    private String instanceUrl;

    @NotBlank
    @Size(max = 255)
    @Pattern(regexp = "^[\\w.-]+$")
    @Column(name = "owner", nullable = false)
    private String owner;

    @NotBlank
    @Size(max = 255)
    @Pattern(regexp = "^[\\w.-]+$")
    @Column(name = "name", nullable = false)
    private String name;

    /** Personal access token for private repositories. Never sent to clients. */
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Size(max = 255)
    @Column(name = "access_token")
    private String accessToken;

    @Column(name = "demo", nullable = false)
    private boolean demo;

    @Column(name = "last_synced_at")
    private Instant lastSyncedAt;

    public String getInstanceUrl() {
        return instanceUrl;
    }

    public void setInstanceUrl(String instanceUrl) {
        this.instanceUrl = instanceUrl;
    }

    public String getOwner() {
        return owner;
    }

    public void setOwner(String owner) {
        this.owner = owner;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public boolean isDemo() {
        return demo;
    }

    public void setDemo(boolean demo) {
        this.demo = demo;
    }

    public Instant getLastSyncedAt() {
        return lastSyncedAt;
    }

    public void setLastSyncedAt(Instant lastSyncedAt) {
        this.lastSyncedAt = lastSyncedAt;
    }
}

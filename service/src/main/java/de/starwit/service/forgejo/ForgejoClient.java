package de.starwit.service.forgejo;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntFunction;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import de.starwit.persistence.exception.NotificationException;

/**
 * Reads milestones and issues of a repository from the Forgejo REST API
 * (works for Codeberg and every other Forgejo or Gitea instance).
 */
@Component
public class ForgejoClient {

    private static final Logger LOG = LoggerFactory.getLogger(ForgejoClient.class);

    private static final ParameterizedTypeReference<List<ForgejoMilestone>> MILESTONES =
            new ParameterizedTypeReference<>() {
            };
    private static final ParameterizedTypeReference<List<ForgejoIssue>> ISSUES =
            new ParameterizedTypeReference<>() {
            };

    private final RestClient restClient;

    @Value("${forgejo.page-limit:50}")
    int pageLimit = 50;

    @Value("${forgejo.max-pages:200}")
    int maxPages = 200;

    @Autowired
    public ForgejoClient(RestClient.Builder builder) {
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(httpClient);
        factory.setReadTimeout(Duration.ofSeconds(30));
        this.restClient = builder.clone().requestFactory(factory).build();
    }

    /** For tests with a mocked server. */
    ForgejoClient(RestClient restClient) {
        this.restClient = restClient;
    }

    /**
     * Loads all milestones and all issues (open and closed, without pull
     * requests) page by page.
     *
     * @param instanceUrl base URL of the instance, e.g. https://codeberg.org
     * @param owner       repository owner
     * @param name        repository name
     * @param token       optional access token for private repositories
     */
    public ForgejoData fetchAll(String instanceUrl, String owner, String name, String token)
            throws NotificationException {
        String base = stripTrailingSlash(instanceUrl) + "/api/v1/repos/{owner}/{repo}";
        List<ForgejoMilestone> milestones = fetchPaged(page -> get(
                base + "/milestones?state=all&limit={limit}&page={page}", token, MILESTONES,
                owner, name, pageLimit, page));
        List<ForgejoIssue> issues = fetchPaged(page -> get(
                base + "/issues?state=all&type=issues&limit={limit}&page={page}", token, ISSUES,
                owner, name, pageLimit, page));
        issues.removeIf(ForgejoIssue::isPullRequest);
        LOG.info("Loaded {} milestones and {} issues from {}/{}/{}", milestones.size(), issues.size(),
                instanceUrl, owner, name);
        return new ForgejoData(milestones, issues);
    }

    private <T> List<T> fetchPaged(IntFunction<List<T>> pageLoader) throws NotificationException {
        List<T> result = new ArrayList<>();
        try {
            for (int page = 1; page <= maxPages; page++) {
                List<T> items = pageLoader.apply(page);
                if (items == null || items.isEmpty()) {
                    break;
                }
                result.addAll(items);
            }
        } catch (RestClientResponseException e) {
            int status = e.getStatusCode().value();
            LOG.info("Forgejo answered with status {}", status);
            switch (status) {
                case 401 -> throw new NotificationException("error.forgejo.unauthorized",
                        "Forgejo rejected the access token.");
                case 403 -> throw new NotificationException("error.forgejo.forbidden",
                        "The access token lacks the required permissions.");
                case 404 -> throw new NotificationException("error.forgejo.notfound",
                        "Repository not found. For private repositories an access token is required.");
                default -> throw new NotificationException("error.forgejo.http",
                        "Forgejo answered with status " + status + ".", String.valueOf(status));
            }
        } catch (ResourceAccessException e) {
            LOG.info("Forgejo not reachable: {}", e.getMessage());
            throw new NotificationException("error.forgejo.unreachable", "Forgejo instance is not reachable.");
        } catch (RestClientException e) {
            LOG.warn("Unexpected answer from Forgejo", e);
            throw new NotificationException("error.forgejo.format",
                    "The answer of the Forgejo instance could not be read.");
        }
        return result;
    }

    private <T> List<T> get(String uriTemplate, String token, ParameterizedTypeReference<List<T>> type,
            Object... uriVariables) {
        return restClient.get()
                .uri(uriTemplate, uriVariables)
                .accept(MediaType.APPLICATION_JSON)
                .headers(h -> {
                    if (token != null && !token.isBlank()) {
                        h.set(HttpHeaders.AUTHORIZATION, "token " + token.trim());
                    }
                })
                .retrieve()
                .body(type);
    }

    static String stripTrailingSlash(String url) {
        return url == null ? "" : url.trim().replaceAll("/+$", "");
    }
}

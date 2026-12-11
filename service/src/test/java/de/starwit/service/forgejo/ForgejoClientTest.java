package de.starwit.service.forgejo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import de.starwit.persistence.exception.NotificationException;

public class ForgejoClientTest {

    private static final String BASE = "https://codeberg.example/api/v1/repos/owner/repo";

    private MockRestServiceServer server;
    private ForgejoClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new ForgejoClient(builder.build());
        client.pageLimit = 2;
    }

    @Test
    void loadsAllPagesAndSkipsPullRequests() throws Exception {
        server.expect(requestTo(BASE + "/milestones?state=all&limit=2&page=1"))
                .andExpect(header("Authorization", "token secret"))
                .andRespond(withSuccess("""
                        [{"id":3,"title":"v1","state":"open","due_on":"2027-01-10T23:59:59+01:00",
                          "open_issues":1,"closed_issues":0,"extra":"ignored"}]""", MediaType.APPLICATION_JSON));
        server.expect(requestTo(BASE + "/milestones?state=all&limit=2&page=2"))
                .andRespond(withSuccess("[]", MediaType.APPLICATION_JSON));
        server.expect(requestTo(BASE + "/issues?state=all&type=issues&limit=2&page=1"))
                .andRespond(withSuccess("""
                        [{"number":1,"title":"A","state":"open","labels":[{"name":"Bug","color":"ff0000"}],
                          "assignees":[{"login":"anna"}],"milestone":{"id":3,"title":"v1","state":"open"}},
                         {"number":2,"title":"PR","state":"open","pull_request":{"merged":false}}]""",
                        MediaType.APPLICATION_JSON));
        server.expect(requestTo(BASE + "/issues?state=all&type=issues&limit=2&page=2"))
                .andRespond(withSuccess("""
                        [{"number":3,"title":"C","state":"closed","closed_at":"2026-12-01T10:00:00Z"}]""",
                        MediaType.APPLICATION_JSON));
        server.expect(requestTo(BASE + "/issues?state=all&type=issues&limit=2&page=3"))
                .andRespond(withSuccess("[]", MediaType.APPLICATION_JSON));

        ForgejoData data = client.fetchAll("https://codeberg.example/", "owner", "repo", "secret");

        server.verify();
        assertThat(data.milestones()).hasSize(1);
        assertThat(data.milestones().get(0).dueOn()).isNotNull();
        assertThat(data.issues()).extracting(ForgejoIssue::number).containsExactly(1L, 3L);
        assertThat(data.issues().get(0).assignees().get(0).name()).isEqualTo("anna");
    }

    @Test
    void mapsNotFoundToNotification() {
        server.expect(requestTo(BASE + "/milestones?state=all&limit=2&page=1"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        assertThatThrownBy(() -> client.fetchAll("https://codeberg.example", "owner", "repo", null))
                .isInstanceOf(NotificationException.class)
                .extracting(e -> ((NotificationException) e).getExceptionKey())
                .isEqualTo("error.forgejo.notfound");
    }

    @Test
    void mapsUnauthorizedToNotification() {
        server.expect(requestTo(BASE + "/milestones?state=all&limit=2&page=1"))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED));

        assertThatThrownBy(() -> client.fetchAll("https://codeberg.example", "owner", "repo", "bad"))
                .extracting(e -> ((NotificationException) e).getExceptionKey())
                .isEqualTo("error.forgejo.unauthorized");
    }
}

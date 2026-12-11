package de.starwit.rest.acceptance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;

import de.starwit.persistence.TestcontainersConfiguration;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@Import(TestcontainersConfiguration.class)
public class RepositoryControllerAcceptanceTest {

    private static final String PATH = "/api/repositories";

    @Autowired
    private MockMvc mvc;

    private final JsonMapper mapper = new JsonMapper();

    private MockHttpServletResponse postJson(String path, String json) throws Exception {
        return mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(json))
                .andReturn().getResponse();
    }

    private JsonNode json(MockHttpServletResponse response) throws Exception {
        return mapper.readTree(response.getContentAsString());
    }

    @Test
    public void canCreateUpdateAndDeleteRepository() throws Exception {
        MockHttpServletResponse response = postJson(PATH, """
                {"instanceUrl":"https://codeberg.org/","owner":"someone","name":"project","accessToken":"secret"}""");
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        JsonNode created = json(response);
        long id = created.get("id").asLong();
        assertThat(created.get("instanceUrl").asString()).isEqualTo("https://codeberg.org");
        assertThat(created.get("hasToken").asBoolean()).isTrue();
        assertThat(response.getContentAsString()).doesNotContain("secret");

        // duplicate is rejected
        response = postJson(PATH, """
                {"instanceUrl":"https://codeberg.org","owner":"someone","name":"project"}""");
        assertThat(response.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(json(response).get("messageKey").asString()).isEqualTo("error.repository.duplicate");

        // update without token keeps the token
        response = mvc.perform(put(PATH).contentType(MediaType.APPLICATION_JSON).content("""
                {"id":%d,"instanceUrl":"https://codeberg.org","owner":"someone","name":"renamed"}""".formatted(id)))
                .andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        assertThat(json(response).get("fullName").asString()).isEqualTo("someone/renamed");
        assertThat(json(response).get("hasToken").asBoolean()).isTrue();

        response = mvc.perform(delete(PATH + "/" + id + "/token")).andReturn().getResponse();
        assertThat(json(response).get("hasToken").asBoolean()).isFalse();

        response = mvc.perform(delete(PATH + "/" + id)).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        response = mvc.perform(get(PATH + "/" + id)).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(HttpStatus.NOT_FOUND.value());
    }

    @Test
    public void isValidated() throws Exception {
        MockHttpServletResponse response = postJson(PATH, """
                {"instanceUrl":"ftp://example.org","owner":"a b","name":""}""");
        assertThat(response.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        JsonNode errors = json(response);
        assertThat(errors.has("instanceUrl")).isTrue();
        assertThat(errors.has("owner")).isTrue();
        assertThat(errors.has("name")).isTrue();
    }

    @Test
    public void canNotFindById() throws Exception {
        MockHttpServletResponse response = mvc.perform(get(PATH + "/4242")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(HttpStatus.NOT_FOUND.value());
        assertThat(json(response).get("messageKey").asString()).isEqualTo("error.repository.notfound");
    }

    @Test
    public void demoRepositoryProvidesOverviewWithHierarchy() throws Exception {
        MockHttpServletResponse response = postJson(PATH + "/demo", "");
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        JsonNode repo = json(response);
        long id = repo.get("id").asLong();
        assertThat(repo.get("demo").asBoolean()).isTrue();
        assertThat(repo.get("issueCount").asLong()).isEqualTo(17);

        // sync of the demo repository refreshes the invented data
        response = postJson(PATH + "/" + id + "/sync", "{}");
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        assertThat(json(response).get("issues").asInt()).isEqualTo(17);

        response = mvc.perform(get(PATH + "/" + id + "/overview")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(HttpStatus.OK.value());
        JsonNode overview = json(response);
        assertThat(overview.get("milestones").size()).isEqualTo(4);
        JsonNode issue10 = null;
        JsonNode issue14 = null;
        for (JsonNode issue : overview.get("issues")) {
            if (issue.get("number").asLong() == 10) {
                issue10 = issue;
            }
            if (issue.get("number").asLong() == 14) {
                issue14 = issue;
            }
        }
        assertThat(issue10).isNotNull();
        assertThat(issue10.get("childNumbers").size()).isEqualTo(3);
        assertThat(issue10.get("checklistTotal").asInt()).isEqualTo(2);
        assertThat(issue10.get("checklistDone").asInt()).isEqualTo(1);
        assertThat(issue14.get("parentNumber").asLong()).isEqualTo(13);

        // creating the demo again does not duplicate it
        postJson(PATH + "/demo", "");
        response = mvc.perform(get(PATH)).andReturn().getResponse();
        long demos = 0;
        for (JsonNode r : json(response)) {
            if (r.get("demo").asBoolean()) {
                demos++;
            }
        }
        assertThat(demos).isEqualTo(1);
    }
}

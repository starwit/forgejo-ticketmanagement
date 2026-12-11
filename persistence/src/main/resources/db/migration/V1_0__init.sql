CREATE TABLE forgejo_repository
(
    id             BIGSERIAL PRIMARY KEY,
    instance_url   VARCHAR(255) NOT NULL,
    owner          VARCHAR(255) NOT NULL,
    name           VARCHAR(255) NOT NULL,
    access_token   VARCHAR(255),
    demo           BOOLEAN      NOT NULL DEFAULT FALSE,
    last_synced_at TIMESTAMP(6) WITH TIME ZONE,
    CONSTRAINT uq_forgejo_repository UNIQUE (instance_url, owner, name)
);

CREATE TABLE milestone
(
    id            BIGSERIAL PRIMARY KEY,
    repository_id BIGINT       NOT NULL REFERENCES forgejo_repository (id) ON DELETE CASCADE,
    forgejo_id    BIGINT       NOT NULL,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    state         VARCHAR(20)  NOT NULL,
    due_on        TIMESTAMP(6) WITH TIME ZONE,
    open_issues   INTEGER      NOT NULL DEFAULT 0,
    closed_issues INTEGER      NOT NULL DEFAULT 0,
    CONSTRAINT uq_milestone UNIQUE (repository_id, forgejo_id)
);

CREATE TABLE label
(
    id            BIGSERIAL PRIMARY KEY,
    repository_id BIGINT       NOT NULL REFERENCES forgejo_repository (id) ON DELETE CASCADE,
    name          VARCHAR(255) NOT NULL,
    color         VARCHAR(6)   NOT NULL,
    CONSTRAINT uq_label UNIQUE (repository_id, name)
);

CREATE TABLE issue
(
    id            BIGSERIAL PRIMARY KEY,
    repository_id BIGINT       NOT NULL REFERENCES forgejo_repository (id) ON DELETE CASCADE,
    milestone_id  BIGINT REFERENCES milestone (id) ON DELETE SET NULL,
    issue_number  BIGINT       NOT NULL,
    title         VARCHAR(1000) NOT NULL,
    state         VARCHAR(20)  NOT NULL,
    body          TEXT,
    author        VARCHAR(255),
    assignees     TEXT,
    comments      INTEGER      NOT NULL DEFAULT 0,
    html_url      VARCHAR(1000),
    due_date      TIMESTAMP(6) WITH TIME ZONE,
    created_at    TIMESTAMP(6) WITH TIME ZONE,
    updated_at    TIMESTAMP(6) WITH TIME ZONE,
    closed_at     TIMESTAMP(6) WITH TIME ZONE,
    CONSTRAINT uq_issue UNIQUE (repository_id, issue_number)
);

CREATE TABLE issue_label
(
    issue_id BIGINT NOT NULL REFERENCES issue (id) ON DELETE CASCADE,
    label_id BIGINT NOT NULL REFERENCES label (id) ON DELETE CASCADE,
    PRIMARY KEY (issue_id, label_id)
);

CREATE INDEX idx_milestone_repository ON milestone (repository_id);
CREATE INDEX idx_label_repository ON label (repository_id);
CREATE INDEX idx_issue_repository ON issue (repository_id);
CREATE INDEX idx_issue_milestone ON issue (milestone_id);

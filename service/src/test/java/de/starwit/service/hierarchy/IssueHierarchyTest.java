package de.starwit.service.hierarchy;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

public class IssueHierarchyTest {

    @Test
    void parsesReferencesAndChecklistItems() {
        IssueHierarchy.Checklist c = IssueHierarchy.parseBody(
                "## Aufgaben\r\n- [x] #11\n- [ ] #12 Endpunkt\n* [X] Doku\n+ [ ] Lasttest\n- nicht relevant\n[ ] auch nicht");
        assertThat(c.refs()).containsExactly(11L, 12L);
        assertThat(c.total()).isEqualTo(2);
        assertThat(c.done()).isEqualTo(1);
    }

    @Test
    void emptyBody() {
        IssueHierarchy.Checklist c = IssueHierarchy.parseBody(null);
        assertThat(c.refs()).isEmpty();
        assertThat(c.total()).isZero();
    }

    @Test
    void lowestReferencingIssueBecomesParent() {
        IssueHierarchy.Structure s = IssueHierarchy.build(Map.of(
                10L, List.of(11L, 12L, 99L, 10L),
                5L, List.of(12L),
                11L, List.of(),
                12L, List.of()));
        assertThat(s.parentOf(11L)).isEqualTo(10L);
        assertThat(s.parentOf(12L)).isEqualTo(5L);
        assertThat(s.parentOf(10L)).isNull();
        assertThat(s.childrenOf(10L)).containsExactly(11L);
        assertThat(s.childrenOf(5L)).containsExactly(12L);
        assertThat(s.childrenOf(99L)).isEmpty();
    }

    @Test
    void cyclesAreBroken() {
        IssueHierarchy.Structure s = IssueHierarchy.build(Map.of(
                1L, List.of(2L),
                2L, List.of(3L),
                3L, List.of(1L)));
        // every issue must reach a root without looping
        for (long n = 1; n <= 3; n++) {
            Long p = s.parentOf(n);
            int steps = 0;
            while (p != null && steps < 5) {
                p = s.parentOf(p);
                steps++;
            }
            assertThat(steps).isLessThan(5);
        }
        assertThat(s.parent()).hasSizeLessThan(3);
    }

    @Test
    void duplicateReferencesAppearOnce() {
        IssueHierarchy.Structure s = IssueHierarchy.build(Map.of(1L, List.of(2L, 2L), 2L, List.of()));
        assertThat(s.childrenOf(1L)).containsExactly(2L);
    }
}

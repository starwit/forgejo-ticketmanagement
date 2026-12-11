package de.starwit.service.impl;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.starwit.service.forgejo.ForgejoData;

public class DemoDataServiceTest {

    @Test
    void demoDataIsConsistent() {
        ForgejoData data = new DemoDataService().buildDemoData();
        assertThat(data.milestones()).hasSize(4);
        assertThat(data.issues()).hasSize(17);
        int countedOpen = data.milestones().stream().mapToInt(m -> m.openIssues()).sum();
        long openWithMilestone = data.issues().stream()
                .filter(i -> i.milestone() != null && "open".equals(i.state())).count();
        assertThat(countedOpen).isEqualTo((int) openWithMilestone);
    }
}

package de.starwit.service.impl;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.starwit.persistence.entity.RepositoryEntity;
import de.starwit.persistence.repository.RepositoryRepository;
import de.starwit.service.dto.RepositoryDto;
import de.starwit.service.forgejo.ForgejoData;
import de.starwit.service.forgejo.ForgejoIssue;
import de.starwit.service.forgejo.ForgejoLabel;
import de.starwit.service.forgejo.ForgejoMilestone;
import de.starwit.service.forgejo.ForgejoUser;

/**
 * Provides an invented example project so the overview can be tried without a
 * Forgejo instance. All dates are relative to today.
 */
@Service
public class DemoDataService {

    static final String DEMO_INSTANCE = "https://codeberg.org";
    static final String DEMO_OWNER = "beispiel";
    static final String DEMO_NAME = "parkraum-plattform";

    @Autowired
    private RepositoryRepository repositoryRepository;

    @Autowired
    private RepositoryService repositoryService;

    @Autowired
    private TicketImportService importService;

    /**
     * Creates the example repository (or refreshes it) and fills it with demo
     * data.
     */
    @Transactional
    public RepositoryDto createDemo() {
        RepositoryEntity repo = repositoryRepository.findFirstByDemoTrue().orElseGet(() -> {
            RepositoryEntity r = new RepositoryEntity();
            r.setInstanceUrl(DEMO_INSTANCE);
            r.setOwner(DEMO_OWNER);
            r.setName(DEMO_NAME);
            r.setDemo(true);
            return repositoryRepository.save(r);
        });
        importService.replaceAll(repo.getId(), buildDemoData(), null);
        return repositoryService.toDto(repositoryRepository.findById(repo.getId()).orElseThrow());
    }

    private record DemoIssue(long number, String title, String state, Long milestone, List<ForgejoLabel> labels,
            List<String> assignees, String checklist, Integer due, int comments) {
    }

    public ForgejoData buildDemoData() {
        ForgejoLabel feature = new ForgejoLabel(1L, "Feature", "3b6fd8");
        ForgejoLabel bug = new ForgejoLabel(2L, "Bug", "d0453a");
        ForgejoLabel docs = new ForgejoLabel(3L, "Doku", "9b6bd6");
        ForgejoLabel infra = new ForgejoLabel(4L, "Infrastruktur", "1f9488");
        ForgejoLabel wip = new ForgejoLabel(5L, "Status/2 In Arbeit", "e7b416");
        ForgejoLabel review = new ForgejoLabel(6L, "Status/3 Review", "f08a3c");
        ForgejoLabel backlog = new ForgejoLabel(7L, "Status/1 Backlog", "8a94a6");

        List<DemoIssue> demo = List.of(
                new DemoIssue(10, "Belegungs-API bereitstellen", "open", 14L, List.of(feature), List.of("akoch"),
                        "- [x] #11\n- [ ] #12\n- [ ] #13\n- [x] Doku-Entwurf\n- [ ] Lasttest", 10, 4),
                new DemoIssue(11, "Datenmodell für Stellplätze", "closed", 14L, List.of(feature), List.of("akoch"),
                        "", null, 2),
                new DemoIssue(12, "Endpunkt für aktuelle Belegung", "open", 14L, List.of(feature, wip),
                        List.of("mlehmann"), "", 6, 1),
                new DemoIssue(13, "Authentifizierung per Token", "open", 14L, List.of(feature, infra),
                        List.of("tbauer"), "- [ ] #14", null, 0),
                new DemoIssue(14, "Automatische Token-Rotation", "open", 15L, List.of(infra), List.of("tbauer"),
                        "", null, 0),
                new DemoIssue(16, "Fehlercodes vereinheitlichen", "open", 14L, List.of(bug, backlog), List.of(),
                        "", null, 3),
                new DemoIssue(17, "API-Referenz schreiben", "open", 14L, List.of(docs, review), List.of("mlehmann"),
                        "- [x] Gliederung\n- [ ] Beispiele", null, 0),
                new DemoIssue(20, "Dashboard Auslastung", "open", 15L, List.of(feature),
                        List.of("akoch", "mlehmann"), "- [ ] #21\n- [ ] #22", null, 1),
                new DemoIssue(21, "Heatmap je Parkzone", "open", 15L, List.of(feature), List.of("akoch"), "", null, 0),
                new DemoIssue(22, "CSV-Export", "closed", 15L, List.of(feature), List.of("mlehmann"), "", null, 0),
                new DemoIssue(23, "Zeitraumfilter", "open", 15L, List.of(feature, backlog), List.of(), "", null, 0),
                new DemoIssue(5, "Sensoren anbinden", "closed", 13L, List.of(feature), List.of("tbauer"), "", null, 6),
                new DemoIssue(6, "Monitoring einrichten", "closed", 13L, List.of(infra), List.of("tbauer"), "", null,
                        1),
                new DemoIssue(30, "Inbetriebnahme Pilotgebiet", "open", 20L, List.of(infra, wip), List.of("tbauer"),
                        "- [x] Standorte geprüft\n- [x] Gateways montiert\n- [ ] Abnahme", -3, 5),
                new DemoIssue(31, "Schulung Ordnungsamt", "open", 20L, List.of(docs, backlog), List.of("akoch"), "",
                        5, 0),
                new DemoIssue(40, "Abhängigkeiten aktualisieren", "open", null, List.of(infra), List.of(), "", null,
                        0),
                new DemoIssue(41, "Tippfehler auf der Startseite", "closed", null, List.of(bug), List.of("mlehmann"),
                        "", null, 0));

        Map<Long, String[]> msDef = new LinkedHashMap<>();
        msDef.put(13L, new String[] { "Version 1.3", "Sensoranbindung\nVerantwortlich: tbauer", "closed", "-24" });
        msDef.put(14L, new String[] { "Version 1.4", "Schnittstelle für Belegungsdaten\n**Verantwortlich:** akoch",
                "open", "12" });
        msDef.put(15L, new String[] { "Version 1.5", "Auswertungen und Export\nVerantwortlich: mlehmann", "open",
                "41" });
        msDef.put(20L, new String[] { "Pilotbetrieb", "Inbetriebnahme im ersten Stadtgebiet\nVerantwortlich: tbauer",
                "open", "-3" });

        Map<Long, ForgejoMilestone> milestones = new LinkedHashMap<>();
        msDef.forEach((id, d) -> {
            int open = (int) demo.stream().filter(i -> id.equals(i.milestone()) && "open".equals(i.state())).count();
            int closed = (int) demo.stream().filter(i -> id.equals(i.milestone()) && "closed".equals(i.state()))
                    .count();
            milestones.put(id, new ForgejoMilestone(id, d[0], d[1], d[2], day(Integer.parseInt(d[3])), open, closed));
        });

        List<ForgejoIssue> issues = new ArrayList<>();
        for (DemoIssue d : demo) {
            String intro = "Kurze Beschreibung, was mit **" + d.title() + "** erreicht werden soll.";
            String body = d.checklist().isEmpty()
                    ? intro + " Details siehe `docs/` im Repository."
                    : "## Ziel\n" + intro + "\n\n## Aufgaben\n" + d.checklist();
            List<ForgejoUser> assignees = d.assignees().stream().map(a -> new ForgejoUser(a, null)).toList();
            String author = d.assignees().isEmpty() ? "akoch" : d.assignees().get(0);
            long n = d.number();
            issues.add(new ForgejoIssue(
                    n,
                    d.title(),
                    d.state(),
                    body,
                    new ForgejoUser(author, null),
                    null,
                    assignees,
                    d.labels(),
                    d.milestone() == null ? null : milestones.get(d.milestone()),
                    d.comments(),
                    null,
                    d.due() == null ? null : day(d.due()),
                    day((int) (-30 + n % 20)),
                    day((int) -(n % 6)),
                    "closed".equals(d.state()) ? day((int) (-(n % 9) - 1)) : null,
                    null));
        }
        return new ForgejoData(new ArrayList<>(milestones.values()), issues);
    }

    private static OffsetDateTime day(int offsetDays) {
        return LocalDate.now().plusDays(offsetDays).atTime(9, 0).atZone(ZoneId.systemDefault()).toOffsetDateTime();
    }
}

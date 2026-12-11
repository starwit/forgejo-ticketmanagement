package de.starwit.service.hierarchy;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Derives the ticket hierarchy from issue descriptions.
 * <p>
 * A checklist entry that starts with an issue reference ({@code - [ ] #12})
 * makes the referenced issue a sub-task of the issue containing the list. All
 * other checklist entries are counted as plain checklist items.
 */
public final class IssueHierarchy {

    private static final Pattern CHECKLIST = Pattern.compile("^\\s*[-*+]\\s+\\[( |x|X)\\]\\s+(.*)$");
    private static final Pattern REFERENCE = Pattern.compile("^#(\\d+)\\b");

    private IssueHierarchy() {
    }

    /** Result of parsing one issue body. */
    public record Checklist(List<Long> refs, int done, int total) {
    }

    /** Parent and children per issue number. */
    public record Structure(Map<Long, Long> parent, Map<Long, List<Long>> children) {

        public Long parentOf(Long number) {
            return parent.get(number);
        }

        public List<Long> childrenOf(Long number) {
            return children.getOrDefault(number, List.of());
        }
    }

    public static Checklist parseBody(String body) {
        List<Long> refs = new ArrayList<>();
        int done = 0;
        int total = 0;
        if (body != null) {
            for (String line : body.split("\n")) {
                Matcher m = CHECKLIST.matcher(line.replace("\r", ""));
                if (!m.matches()) {
                    continue;
                }
                Matcher r = REFERENCE.matcher(m.group(2));
                if (r.find()) {
                    try {
                        refs.add(Long.parseLong(r.group(1)));
                    } catch (NumberFormatException e) {
                        // number too large - ignore entry
                    }
                } else {
                    total++;
                    if (!" ".equals(m.group(1))) {
                        done++;
                    }
                }
            }
        }
        return new Checklist(refs, done, total);
    }

    /**
     * Builds the hierarchy. Every issue gets at most one parent: the issue with
     * the lowest number that references it. References to unknown issues and
     * to itself are ignored, cycles are broken.
     *
     * @param refsByIssue referenced issue numbers per issue number
     */
    public static Structure build(Map<Long, List<Long>> refsByIssue) {
        Map<Long, List<Long>> sorted = new TreeMap<>(refsByIssue);
        Map<Long, Long> parent = new HashMap<>();
        sorted.forEach((number, refs) -> {
            for (Long child : refs) {
                if (sorted.containsKey(child) && !child.equals(number) && !parent.containsKey(child)) {
                    parent.put(child, number);
                }
            }
        });

        for (Long key : new ArrayList<>(new TreeMap<>(parent).keySet())) {
            Set<Long> seen = new HashSet<>();
            seen.add(key);
            Long p = parent.get(key);
            while (p != null) {
                if (seen.contains(p)) {
                    parent.remove(key);
                    break;
                }
                seen.add(p);
                p = parent.get(p);
            }
        }

        Map<Long, List<Long>> children = new HashMap<>();
        sorted.forEach((number, refs) -> {
            Set<Long> kids = new LinkedHashSet<>();
            for (Long child : refs) {
                if (number.equals(parent.get(child))) {
                    kids.add(child);
                }
            }
            children.put(number, Collections.unmodifiableList(new ArrayList<>(kids)));
        });
        return new Structure(Collections.unmodifiableMap(parent), Collections.unmodifiableMap(children));
    }
}

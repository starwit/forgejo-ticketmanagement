package de.starwit.application;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main SpringApplication to start the whole project.
 * <p>
 * JPA repositories and entities are registered by the
 * {@code PersistenceApplication} found through the component scan.
 */
@SpringBootApplication(scanBasePackages = {
        "de.starwit.rest",
        "de.starwit.service",
        "de.starwit.persistence",
        "de.starwit.application.config"
})
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(new Class[] { Application.class }, args);
    }
}

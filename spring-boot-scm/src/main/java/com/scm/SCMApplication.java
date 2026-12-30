package com.scm;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the Smart Contact Management System.
 * Enables Spring Boot auto-configuration, component scanning under com.scm,
 * and launches the embedded Tomcat servlet container.
 */
@SpringBootApplication
public class SCMApplication {

    public static void main(String[] args) {
        SpringApplication.run(SCMApplication.class, args);
    }
}

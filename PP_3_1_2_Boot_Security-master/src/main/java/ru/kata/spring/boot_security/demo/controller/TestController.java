package ru.kata.spring.boot_security.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class TestController {

    @GetMapping("/api/test")
    public String test() {
        return "TEST WORKS!";
    }

    @GetMapping("/api/test/users")
    public List<Map<String, Object>> testUsers() {
        return List.of(
                Map.of("id", 1, "name", "Test User", "email", "test@test.com"),
                Map.of("id", 2, "name", "Admin User", "email", "admin@test.com")
        );
    }
}
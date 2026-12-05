package com.fiitjobs.fiit_jobs.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fiitjobs.fiit_jobs.dto.AuthDtos.AuthResponse;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.LoginRequest;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.RegisterRequest;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.UserResponse;
import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        AuthResponse auth = authService.register(request);
        return ResponseEntity.ok(Map.of("success", true, "message", "Registration successful.", "data", auth));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        AuthResponse auth = authService.login(request);
        return ResponseEntity.ok(Map.of("success", true, "message", "Login successful.", "data", auth));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthorized."));
        }
        User user = authService.getByEmail(authentication.getName());
        return ResponseEntity.ok(Map.of("success", true, "data", Map.of("user", UserResponse.from(user))));
    }

    @PatchMapping("/me")
    public ResponseEntity<Map<String, Object>> updateMe(@RequestBody Map<String, Object> updates, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthorized."));
        User user = authService.updateProfile(authentication.getName(), updates);
        return ResponseEntity.ok(Map.of("success", true, "message", "Profile updated.", "data", Map.of("user", UserResponse.from(user))));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout() {
        return ResponseEntity.ok(Map.of("success", true, "message", "Logged out."));
    }
}

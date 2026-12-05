package com.fiitjobs.fiit_jobs.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.fiitjobs.fiit_jobs.dto.AuthDtos.AuthResponse;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.LoginRequest;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.RegisterRequest;
import com.fiitjobs.fiit_jobs.dto.AuthDtos.UserResponse;
import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.repository.UserRepository;
import com.fiitjobs.fiit_jobs.security.JwtService;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.fullName() == null || request.fullName().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name is required.");
        }
        if (request.email() == null || request.email().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required.");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters.");
        }

        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already exists with this email.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(User.Role.STUDENT);
        user.setActive(true);
        user = userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name().toLowerCase());
        return new AuthResponse(token, UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest request) {
        if (request == null || request.email() == null || request.password() == null
                || request.email().trim().isEmpty() || request.password().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        String email = request.email().trim().toLowerCase();
        System.out.println("Login validation email: " + email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        System.out.println("Login account found: true, active: " + user.isActive() + ", role: " + user.getRole());

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "This account is inactive.");
        }
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name().toLowerCase());
        return new AuthResponse(token, UserResponse.from(user));
    }

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found."));
    }

    public User updateProfile(String email, Map<String, Object> updates) {
        User user = getByEmail(email);
        Object fullName = updates.get("fullName");
        Object phone = updates.get("phone");
        if (fullName instanceof String value && !value.trim().isEmpty()) user.setFullName(value.trim());
        if (phone instanceof String value) user.setPhone(value.trim());
        Object profile = updates.get("profile");
        if (profile instanceof Map<?, ?> values) {
            Object headline = values.get("headline"); Object location = values.get("location");
            if (headline instanceof String value) user.setHeadline(value.trim());
            if (location instanceof String value) user.setLocation(value.trim());
        }
        return userRepository.save(user);
    }
}

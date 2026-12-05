package com.fiitjobs.fiit_jobs.dto;

import com.fiitjobs.fiit_jobs.entity.User;

public class AuthDtos {

    public record RegisterRequest(String fullName, String email, String phone, String password) {}

    public record LoginRequest(String email, String password) {}

    public record UserResponse(Long id, String fullName, String email, String phone, String role, String profileImage, String headline, String location, boolean isActive) {
        public static UserResponse from(User user) {
            return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name().toLowerCase(),
                user.getProfileImage(),
                user.getHeadline(),
                user.getLocation(),
                user.isActive()
            );
        }
    }

    public record AuthResponse(String token, UserResponse user) {}
}

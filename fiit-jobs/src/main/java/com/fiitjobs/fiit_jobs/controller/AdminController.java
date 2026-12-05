package com.fiitjobs.fiit_jobs.controller;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.repository.CourseRepository;
import com.fiitjobs.fiit_jobs.repository.JobRepository;
import com.fiitjobs.fiit_jobs.repository.UserRepository;
import com.fiitjobs.fiit_jobs.repository.ApplicationRepository;
import com.fiitjobs.fiit_jobs.repository.EnquiryRepository;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final CourseRepository courseRepository;
    private final ApplicationRepository applicationRepository;
    private final EnquiryRepository enquiryRepository;

    public AdminController(UserRepository userRepository, JobRepository jobRepository, CourseRepository courseRepository, ApplicationRepository applicationRepository, EnquiryRepository enquiryRepository) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.courseRepository = courseRepository;
        this.applicationRepository = applicationRepository;
        this.enquiryRepository = enquiryRepository;
    }

    @GetMapping("/dashboard/stats")
    public Map<String, Object> stats() {
        long totalUsers = userRepository.count();
        long students = userRepository.findAll().stream().filter(user -> user.getRole() == User.Role.STUDENT).count();
        long totalJobs = jobRepository.count();
        long activeJobs = jobRepository.findByStatusOrderByCreatedAtDesc("published").size();

        return Map.of(
            "success", true,
            "data", Map.of(
                "totalUsers", totalUsers,
                "jobSeekers", students,
                "totalJobs", totalJobs,
                "activeJobs", activeJobs,
                "totalApplications", applicationRepository.count(),
                "pendingApplications", applicationRepository.countByStatusIn(List.of("Applied", "Under Review")),
                "totalCourses", courseRepository.count(),
                "courseEnquiries", enquiryRepository.findByType("course").size(),
                "serviceEnquiries", enquiryRepository.findByType("service").size(),
                "successfulPlacements", applicationRepository.countByStatus("Selected")
            )
        );
    }

    @GetMapping("/dashboard/recent-activities")
    public Map<String, Object> recent() {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(5).toList();
        List<com.fiitjobs.fiit_jobs.entity.Job> jobs = jobRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(5).toList();
        return Map.of(
            "success", true,
            "data", Map.of(
                "applications", applicationRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(5).toList(),
                "users", users,
                "jobs", jobs,
                "enquiries", enquiryRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(5).toList()
            )
        );
    }

    @GetMapping("/users")
    public Map<String, Object> users(@RequestParam(required = false) String role,
                                     @RequestParam(required = false) String q) {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        users = users.stream().filter(user -> {
            boolean roleMatch = role == null || role.isBlank() || role.equalsIgnoreCase(user.getRole().name());
            boolean searchMatch = q == null || q.isBlank()
                || user.getFullName().toLowerCase().contains(q.toLowerCase())
                || user.getEmail().toLowerCase().contains(q.toLowerCase());
            return roleMatch && searchMatch;
        }).toList();
        return Map.of("success", true, "data", users);
    }

    @PatchMapping("/users/{id}")
    public Map<String, Object> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        if (updates.containsKey("fullName")) user.setFullName(String.valueOf(updates.get("fullName")));
        if (updates.containsKey("phone")) user.setPhone(String.valueOf(updates.get("phone")));
        if (updates.containsKey("profileImage")) user.setProfileImage(String.valueOf(updates.get("profileImage")));
        if (updates.containsKey("isActive")) user.setActive(Boolean.parseBoolean(String.valueOf(updates.get("isActive"))));
        User saved = userRepository.save(user);
        return Map.of("success", true, "data", saved);
    }
}

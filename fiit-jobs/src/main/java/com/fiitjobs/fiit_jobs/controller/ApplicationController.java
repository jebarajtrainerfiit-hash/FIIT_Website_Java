package com.fiitjobs.fiit_jobs.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import com.fiitjobs.fiit_jobs.entity.Application;
import com.fiitjobs.fiit_jobs.entity.Job;
import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.repository.ApplicationRepository;
import com.fiitjobs.fiit_jobs.repository.JobRepository;
import com.fiitjobs.fiit_jobs.repository.UserRepository;

@RestController @RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationRepository applications; private final JobRepository jobs; private final UserRepository users; private final Path uploadDirectory;
    public ApplicationController(ApplicationRepository applications, JobRepository jobs, UserRepository users, @Value("${app.upload-dir}") String uploadDirectory) { this.applications = applications; this.jobs = jobs; this.users = users; this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize(); }
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> create(Authentication authentication, @RequestParam Long jobId, @RequestParam(required = false, defaultValue = "") String coverLetter, @RequestParam("resume") MultipartFile resume) {
        User student = student(authentication);
        Job job = jobs.findById(jobId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found."));
        if (!"published".equalsIgnoreCase(job.getStatus())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This job is not accepting applications.");
        if (resume.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A resume file is required.");
        if (applications.existsByStudentIdAndJobId(student.getId(), jobId)) throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already applied for this job.");
        String original = resume.getOriginalFilename() == null ? "resume" : Path.of(resume.getOriginalFilename()).getFileName().toString();
        if (!original.matches("(?i).+\\.(pdf|doc|docx)$")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume must be a PDF, DOC, or DOCX file.");
        try {
            Files.createDirectories(uploadDirectory); String stored = UUID.randomUUID() + "-" + original.replaceAll("[^A-Za-z0-9._-]", "_"); Path destination = uploadDirectory.resolve(stored).normalize();
            if (!destination.startsWith(uploadDirectory)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid resume filename.");
            Files.copy(resume.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
            Application application = new Application(); application.setStudent(student); application.setJob(job); application.setCoverLetter(coverLetter.trim()); application.setResumeFilename(original); application.setResumePath(destination.toString());
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "message", "Application submitted successfully.", "data", applications.save(application)));
        } catch (IOException exception) { throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to store resume.", exception); }
    }
    @GetMapping("/my") public Map<String, Object> mine(Authentication authentication) { User student = student(authentication); return Map.of("success", true, "data", applications.findByStudentIdOrderByCreatedAtDesc(student.getId())); }
    @GetMapping public Map<String, Object> list(Authentication authentication) {
        admin(authentication);
        return Map.of("success", true, "data", applications.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")));
    }
    @GetMapping("/{id}/resume") public ResponseEntity<Resource> resume(@PathVariable Long id, Authentication authentication) throws IOException { Application application = applications.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found.")); User requester = authenticatedUser(authentication); if (requester.getRole() != User.Role.ADMIN && !application.getStudent().getId().equals(requester.getId())) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied."); Resource resource = new UrlResource(Path.of(application.getResumePath()).toUri()); if (!resource.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume file not found."); return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + application.getResumeFilename().replace("\"", "") + "\"").body(resource); }
    @PatchMapping("/{id}/status") public Map<String, Object> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> updates, Authentication authentication) {
        admin(authentication);
        Application application = applications.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found."));
        String status = String.valueOf(updates.getOrDefault("status", "")).trim();
        if (!java.util.Set.of("Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected", "Withdrawn").contains(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid application status.");
        application.setStatus(status);
        return Map.of("success", true, "message", "Application status updated.", "data", applications.save(application));
    }
    @PatchMapping("/{id}/withdraw") public Map<String, Object> withdraw(@PathVariable Long id, Authentication authentication) {
        User student = student(authentication);
        Application application = applications.findByIdAndStudentId(id, student.getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found."));
        if (java.util.Set.of("Selected", "Rejected", "Withdrawn").contains(application.getStatus())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This application can no longer be withdrawn.");
        application.setStatus("Withdrawn");
        return Map.of("success", true, "message", "Application withdrawn.", "data", applications.save(application));
    }
    private User authenticatedUser(Authentication authentication) { if (authentication == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required."); return users.findByEmail(authentication.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found.")); }
    private void admin(Authentication authentication) { if (authenticatedUser(authentication).getRole() != User.Role.ADMIN) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access is required."); }
    private User student(Authentication authentication) { if (authentication == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required."); User user = users.findByEmail(authentication.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found.")); if (user.getRole() != User.Role.STUDENT) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can perform this action."); return user; }
}

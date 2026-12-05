package com.fiitjobs.fiit_jobs.controller;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import com.fiitjobs.fiit_jobs.entity.Course;
import com.fiitjobs.fiit_jobs.entity.Enquiry;
import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.repository.CourseRepository;
import com.fiitjobs.fiit_jobs.repository.EnquiryRepository;
import com.fiitjobs.fiit_jobs.repository.UserRepository;
@RestController @RequestMapping("/api/enquiries")
public class EnquiryController {
    private final EnquiryRepository enquiries; private final CourseRepository courses; private final UserRepository users;
    public EnquiryController(EnquiryRepository enquiries, CourseRepository courses, UserRepository users) { this.enquiries = enquiries; this.courses = courses; this.users = users; }
    public record CreateEnquiry(String name, String email, String phone, String subject, String message, String type, Long relatedId) {}
    @PostMapping public ResponseEntity<Map<String, Object>> create(@RequestBody CreateEnquiry request, Authentication authentication) {
        if (request.name() == null || request.name().isBlank() || request.email() == null || request.email().isBlank() || request.message() == null || request.message().trim().length() < 10) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, and a message of at least 10 characters are required.");
        Enquiry enquiry = new Enquiry(); enquiry.setName(request.name().trim()); enquiry.setEmail(request.email().trim().toLowerCase()); enquiry.setPhone(request.phone()); enquiry.setSubject(request.subject()); enquiry.setMessage(request.message().trim()); enquiry.setType(request.type() == null ? "contact" : request.type());
        if ("course".equalsIgnoreCase(enquiry.getType())) { if (authentication == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please login to enquire about a course."); User student = users.findByEmail(authentication.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found.")); if (student.getRole() != User.Role.STUDENT) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can enquire about courses."); if (request.relatedId() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Course ID is required."); Course course = courses.findById(request.relatedId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found.")); enquiry.setStudent(student); enquiry.setCourse(course); }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "message", "Enquiry submitted successfully.", "data", enquiries.save(enquiry)));
    }
    @GetMapping public Map<String, Object> list(Authentication authentication) { admin(authentication); return Map.of("success", true, "data", enquiries.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))); }
    @PatchMapping("/{id}") public Map<String, Object> update(@PathVariable Long id, @RequestBody Map<String, Object> updates, Authentication authentication) {
        admin(authentication); Enquiry enquiry = enquiries.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found."));
        if (updates.containsKey("status")) { String status = String.valueOf(updates.get("status")); if (!java.util.Set.of("New", "In Progress", "Resolved").contains(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid enquiry status."); enquiry.setStatus(status); }
        if (updates.containsKey("internalNotes")) enquiry.setInternalNotes(String.valueOf(updates.get("internalNotes")));
        return Map.of("success", true, "data", enquiries.save(enquiry));
    }
    @DeleteMapping("/{id}") public Map<String, Object> delete(@PathVariable Long id, Authentication authentication) { admin(authentication); if (!enquiries.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found."); enquiries.deleteById(id); return Map.of("success", true, "message", "Enquiry deleted."); }
    private void admin(Authentication authentication) { if (authentication == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required."); User user = users.findByEmail(authentication.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found.")); if (user.getRole() != User.Role.ADMIN) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access is required."); }
}

package com.fiitjobs.fiit_jobs.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.fiitjobs.fiit_jobs.entity.Course;
import com.fiitjobs.fiit_jobs.repository.CourseRepository;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseRepository courseRepository;

    public CourseController(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String admin,
                                    @RequestParam(required = false) String level,
                                    @RequestParam(required = false) String category) {
        List<Course> courses = "true".equals(admin)
            ? courseRepository.findAll()
            : courseRepository.findByStatusOrderByFeaturedDescCreatedAtDesc("published");
        courses = courses.stream().filter(course -> {
            boolean levelMatch = level == null || level.isBlank() || level.equalsIgnoreCase(course.getLevel());
            boolean categoryMatch = category == null || category.isBlank() || category.equalsIgnoreCase(course.getCategory());
            return levelMatch && categoryMatch;
        }).toList();
        return Map.of("success", true, "data", courses);
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable String id) {
        Course course;
        if (id.matches("\\d+")) {
            course = courseRepository.findById(Long.parseLong(id))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found."));
        } else {
            course = courseRepository.findBySlug(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found."));
        }
        return Map.of("success", true, "data", course);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> create(@RequestBody Course course) {
        course.setId(null);
        if (course.getSlug() == null || course.getSlug().isBlank()) {
            course.setSlug(course.getTitle().toLowerCase().trim().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", ""));
        }
        Course saved = courseRepository.save(course);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "message", "Course created.", "data", saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Course updates) {
        Course course = courseRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found."));
        course.setTitle(updates.getTitle());
        course.setDescription(updates.getDescription());
        course.setIcon(updates.getIcon());
        course.setCategory(updates.getCategory());
        course.setLevel(updates.getLevel());
        course.setDuration(updates.getDuration());
        course.setMode(updates.getMode());
        course.setFees(updates.getFees());
        course.setFeatured(updates.isFeatured());
        course.setStatus(updates.getStatus());
        if (updates.getSlug() != null && !updates.getSlug().isBlank()) course.setSlug(updates.getSlug());
        Course saved = courseRepository.save(course);
        return Map.of("success", true, "message", "Course updated.", "data", saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> archive(@PathVariable Long id) {
        Course course = courseRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found."));
        course.setStatus("archived");
        Course saved = courseRepository.save(course);
        return Map.of("success", true, "message", "Course archived.", "data", saved);
    }
}

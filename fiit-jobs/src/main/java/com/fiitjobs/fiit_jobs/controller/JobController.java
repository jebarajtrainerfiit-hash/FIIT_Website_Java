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

import com.fiitjobs.fiit_jobs.entity.Job;
import com.fiitjobs.fiit_jobs.repository.JobRepository;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobRepository jobRepository;

    public JobController(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String admin,
                                    @RequestParam(required = false) String category,
                                    @RequestParam(required = false) String location,
                                    @RequestParam(required = false) String experience,
                                    @RequestParam(required = false) String type,
                                    @RequestParam(required = false) String q) {
        List<Job> jobs = "true".equals(admin)
            ? jobRepository.findAll()
            : jobRepository.findByStatusOrderByCreatedAtDesc("published");

        String search = q == null ? "" : q.toLowerCase().trim();
        String locationSearch = location == null ? "" : location.toLowerCase().trim();
        jobs = jobs.stream().filter(job -> {
            boolean categoryMatch = category == null || category.isBlank() || category.equalsIgnoreCase(job.getCategory());
            boolean locationMatch = locationSearch.isBlank() || (job.getLocation() != null && job.getLocation().toLowerCase().contains(locationSearch));
            boolean experienceMatch = experience == null || experience.isBlank() || experience.equalsIgnoreCase(job.getExperienceLevel());
            boolean typeMatch = type == null || type.isBlank() || type.equalsIgnoreCase(job.getEmploymentType());
            String text = (job.getTitle() + " " + job.getCompanyName() + " " + String.join(" ", job.getSkills())).toLowerCase();
            boolean searchMatch = search.isBlank() || text.contains(search);
            return categoryMatch && locationMatch && experienceMatch && typeMatch && searchMatch;
        }).toList();

        return Map.of("success", true, "data", jobs);
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable Long id) {
        Job job = jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found."));
        return Map.of("success", true, "data", job);
    }

    @GetMapping("/{id}/related")
    public Map<String, Object> related(@PathVariable Long id) {
        Job selected = jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found."));
        List<Job> related = jobRepository.findByStatusOrderByCreatedAtDesc("published").stream()
            .filter(job -> !job.getId().equals(selected.getId()))
            .filter(job -> selected.getCategory() != null && selected.getCategory().equalsIgnoreCase(job.getCategory()))
            .limit(4)
            .toList();
        return Map.of("success", true, "data", related);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> create(@RequestBody Job job) {
        job.setId(null);
        Job saved = jobRepository.save(job);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("success", true, "message", "Job created.", "data", saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Job updates) {
        Job existing = jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found."));
        existing.setTitle(updates.getTitle());
        existing.setCompanyName(updates.getCompanyName());
        existing.setLocation(updates.getLocation());
        existing.setCategory(updates.getCategory());
        existing.setEmploymentType(updates.getEmploymentType());
        existing.setExperienceLevel(updates.getExperienceLevel());
        existing.setSalary(updates.getSalary());
        existing.setDescription(updates.getDescription());
        existing.setAboutCompany(updates.getAboutCompany());
        existing.setResponsibilities(updates.getResponsibilities());
        existing.setQualifications(updates.getQualifications());
        existing.setSkills(updates.getSkills());
        existing.setBenefits(updates.getBenefits());
        existing.setVacancies(updates.getVacancies());
        existing.setFeatured(updates.isFeatured());
        existing.setStatus(updates.getStatus());
        Job saved = jobRepository.save(existing);
        return Map.of("success", true, "message", "Job updated.", "data", saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> archive(@PathVariable Long id) {
        Job job = jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found."));
        job.setStatus("archived");
        Job saved = jobRepository.save(job);
        return Map.of("success", true, "message", "Job archived.", "data", saved);
    }
}

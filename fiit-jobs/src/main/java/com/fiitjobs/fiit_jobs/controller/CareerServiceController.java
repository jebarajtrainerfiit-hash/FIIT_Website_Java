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
import com.fiitjobs.fiit_jobs.entity.CareerService;
import com.fiitjobs.fiit_jobs.repository.CareerServiceRepository;

@RestController
@RequestMapping("/api/services")
public class CareerServiceController {
    private final CareerServiceRepository repository;
    public CareerServiceController(CareerServiceRepository repository) { this.repository = repository; }
    @GetMapping public Map<String, Object> list(@RequestParam(required = false) String admin, @RequestParam(required = false) String category) {
        List<CareerService> services = "true".equals(admin) ? repository.findAll() : repository.findByStatusOrderByCreatedAtDesc("published");
        if (category != null && !category.isBlank()) services = services.stream().filter(service -> category.equalsIgnoreCase(service.getCategory())).toList();
        return Map.of("success", true, "data", services);
    }
    @GetMapping("/{id}") public Map<String, Object> get(@PathVariable String id) {
        CareerService service = id.matches("\\d+") ? repository.findById(Long.parseLong(id)).orElseThrow(() -> missing()) : repository.findBySlug(id).orElseThrow(() -> missing());
        return Map.of("success", true, "data", service);
    }
    @PostMapping @PreAuthorize("hasRole('ADMIN')") public ResponseEntity<Map<String, Object>> create(@RequestBody CareerService service) { service.setId(null); return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "data", repository.save(service))); }
    @PutMapping("/{id}") @PreAuthorize("hasRole('ADMIN')") public Map<String, Object> update(@PathVariable Long id, @RequestBody CareerService updates) { CareerService service = repository.findById(id).orElseThrow(() -> missing()); updates.setId(service.getId()); return Map.of("success", true, "data", repository.save(updates)); }
    @DeleteMapping("/{id}") @PreAuthorize("hasRole('ADMIN')") public Map<String, Object> archive(@PathVariable Long id) { CareerService service = repository.findById(id).orElseThrow(() -> missing()); service.setStatus("archived"); return Map.of("success", true, "message", "Career service archived.", "data", repository.save(service)); }
    private ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.NOT_FOUND, "Career service not found."); }
}

package com.fiitjobs.fiit_jobs.controller;

import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fiitjobs.fiit_jobs.entity.WebsiteSettings;
import com.fiitjobs.fiit_jobs.repository.WebsiteSettingsRepository;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final WebsiteSettingsRepository repository;

    public SettingsController(WebsiteSettingsRepository repository) {
        this.repository = repository;
    }

    private WebsiteSettings getOrCreate() {
        return repository.findAll().stream().findFirst().orElseGet(() -> {
            WebsiteSettings settings = new WebsiteSettings();
            settings.setHeroBadge("Trusted by job seekers and employers");
            settings.setHeroTitle("Find the job that moves your career forward");
            settings.setHeroSubtitle("Search thousands of openings, improve your resume and learn new skills - all in one place.");
            return repository.save(settings);
        });
    }

    @GetMapping
    public Map<String, Object> get() {
        WebsiteSettings settings = getOrCreate();
        return Map.of("success", true, "data", Map.of(
            "hero", Map.of(
                "badge", settings.getHeroBadge() == null ? "" : settings.getHeroBadge(),
                "title", settings.getHeroTitle() == null ? "" : settings.getHeroTitle(),
                "subtitle", settings.getHeroSubtitle() == null ? "" : settings.getHeroSubtitle()
            ),
            "contact", Map.of(
                "phone", settings.getContactPhone() == null ? "" : settings.getContactPhone(),
                "email", settings.getContactEmail() == null ? "" : settings.getContactEmail(),
                "address", settings.getContactAddress() == null ? "" : settings.getContactAddress()
            ),
            "footer", Map.of("text", settings.getFooterText() == null ? "" : settings.getFooterText())
        ));
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SuppressWarnings("unchecked")
    public Map<String, Object> update(@RequestBody Map<String, Object> input) {
        WebsiteSettings settings = getOrCreate();

        Map<String, Object> hero = (Map<String, Object>) input.getOrDefault("hero", Map.of());
        Map<String, Object> contact = (Map<String, Object>) input.getOrDefault("contact", Map.of());
        Map<String, Object> footer = (Map<String, Object>) input.getOrDefault("footer", Map.of());

        if (hero.containsKey("badge")) settings.setHeroBadge(String.valueOf(hero.get("badge")));
        if (hero.containsKey("title")) settings.setHeroTitle(String.valueOf(hero.get("title")));
        if (hero.containsKey("subtitle")) settings.setHeroSubtitle(String.valueOf(hero.get("subtitle")));
        if (contact.containsKey("phone")) settings.setContactPhone(String.valueOf(contact.get("phone")));
        if (contact.containsKey("email")) settings.setContactEmail(String.valueOf(contact.get("email")));
        if (contact.containsKey("address")) settings.setContactAddress(String.valueOf(contact.get("address")));
        if (footer.containsKey("text")) settings.setFooterText(String.valueOf(footer.get("text")));

        WebsiteSettings saved = repository.save(settings);
        return get();
    }
}

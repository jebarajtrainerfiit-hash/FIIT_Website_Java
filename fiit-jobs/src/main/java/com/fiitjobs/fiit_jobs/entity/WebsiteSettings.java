package com.fiitjobs.fiit_jobs.entity;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "website_settings")
@Getter
@Setter
public class WebsiteSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 500)
    private String heroBadge;

    @Column(length = 500)
    private String heroTitle;

    @Column(columnDefinition = "TEXT")
    private String heroSubtitle;

    private String contactPhone;
    private String contactEmail;

    @Column(columnDefinition = "TEXT")
    private String contactAddress;

    @Column(columnDefinition = "TEXT")
    private String footerText;

    @ElementCollection
    private List<String> statistics = List.of();
}

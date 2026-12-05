package com.fiitjobs.fiit_jobs.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "career_services")
@Getter
@Setter
public class CareerService {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String title;
    @Column(nullable = false, unique = true) private String slug;
    @Column(name = "short_description", columnDefinition = "TEXT") private String shortDescription;
    @Column(columnDefinition = "TEXT") private String description;
    private String icon = "file";
    private String category = "Career Support";
    private String duration = "";
    private Double price = 0.0;
    @Column(nullable = false) private String status = "published";
    @ElementCollection(fetch = FetchType.EAGER) @CollectionTable(name = "career_service_benefits", joinColumns = @JoinColumn(name = "service_id")) @Column(name = "value", columnDefinition = "TEXT") private List<String> benefits = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER) @CollectionTable(name = "career_service_features", joinColumns = @JoinColumn(name = "service_id")) @Column(name = "value", columnDefinition = "TEXT") private List<String> features = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER) @CollectionTable(name = "career_service_process", joinColumns = @JoinColumn(name = "service_id")) @Column(name = "value", columnDefinition = "TEXT") private List<String> process = new ArrayList<>();
    @CreationTimestamp @Column(name = "created_at", updatable = false) private LocalDateTime createdAt;
    @UpdateTimestamp @Column(name = "updated_at") private LocalDateTime updatedAt;
    @JsonProperty("_id") public Long get_id() { return id; }
}

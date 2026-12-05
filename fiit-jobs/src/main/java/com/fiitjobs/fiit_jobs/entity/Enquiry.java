package com.fiitjobs.fiit_jobs.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "enquiries")
@Getter
@Setter
public class Enquiry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id")
    private User student;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "course_id")
    private Course course;
    @Column(nullable = false) private String name;
    @Column(nullable = false) private String email;
    private String phone;
    private String subject;
    @Column(nullable = false, columnDefinition = "TEXT") private String message;
    @Column(name = "enquiry_type", nullable = false) private String type;
    @Column(nullable = false) private String status = "New";
    @Column(name = "internal_notes", columnDefinition = "TEXT") private String internalNotes = "";
    @CreationTimestamp @Column(name = "created_at", updatable = false) private LocalDateTime createdAt;
    @JsonProperty("_id") public Long get_id() { return id; }
}

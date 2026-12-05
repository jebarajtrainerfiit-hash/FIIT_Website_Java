package com.fiitjobs.fiit_jobs.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fiitjobs.fiit_jobs.entity.Course;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByStatusOrderByFeaturedDescCreatedAtDesc(String status);
    Optional<Course> findBySlug(String slug);
}

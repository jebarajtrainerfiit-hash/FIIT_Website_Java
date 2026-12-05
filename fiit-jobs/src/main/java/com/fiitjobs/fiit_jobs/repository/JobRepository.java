package com.fiitjobs.fiit_jobs.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fiitjobs.fiit_jobs.entity.Job;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByStatusOrderByCreatedAtDesc(String status);
}

package com.fiitjobs.fiit_jobs.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.fiitjobs.fiit_jobs.entity.CareerService;

public interface CareerServiceRepository extends JpaRepository<CareerService, Long> {
    List<CareerService> findByStatusOrderByCreatedAtDesc(String status);
    Optional<CareerService> findBySlug(String slug);
}

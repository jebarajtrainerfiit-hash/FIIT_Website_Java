package com.fiitjobs.fiit_jobs.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.fiitjobs.fiit_jobs.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    Optional<Application> findByIdAndStudentId(Long id, Long studentId);
    boolean existsByStudentIdAndJobId(Long studentId, Long jobId);
    long countByStatusIn(java.util.Collection<String> statuses);
    long countByStatus(String status);
}

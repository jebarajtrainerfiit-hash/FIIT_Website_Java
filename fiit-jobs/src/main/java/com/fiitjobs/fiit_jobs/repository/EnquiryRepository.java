package com.fiitjobs.fiit_jobs.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.fiitjobs.fiit_jobs.entity.Enquiry;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findByType(String type);
}

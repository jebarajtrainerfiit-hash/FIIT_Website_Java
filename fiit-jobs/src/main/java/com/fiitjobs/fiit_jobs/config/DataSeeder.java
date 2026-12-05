package com.fiitjobs.fiit_jobs.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.fiitjobs.fiit_jobs.entity.Course;
import com.fiitjobs.fiit_jobs.entity.Job;
import com.fiitjobs.fiit_jobs.entity.User;
import com.fiitjobs.fiit_jobs.repository.CourseRepository;
import com.fiitjobs.fiit_jobs.repository.JobRepository;
import com.fiitjobs.fiit_jobs.repository.UserRepository;

@Configuration
public class DataSeeder {

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.full-name}")
    private String adminFullName;

    @Value("${app.admin.reset-password:false}")
    private boolean resetAdminPassword;

    @Bean
    public CommandLineRunner seedDatabase(UserRepository userRepository,
                                          JobRepository jobRepository,
                                          CourseRepository courseRepository,
                                          PasswordEncoder passwordEncoder) {
        return args -> {
            String email = adminEmail.trim().toLowerCase();
            if (userRepository.findByEmail(email).isEmpty()) {
                User admin = new User();
                admin.setFullName(adminFullName);
                admin.setEmail(email);
                admin.setRole(User.Role.ADMIN);
                admin.setActive(true);
                admin.setPassword(passwordEncoder.encode(adminPassword));
                userRepository.save(admin);
            } else if (resetAdminPassword) {
                User admin = userRepository.findByEmail(email).orElseThrow();
                admin.setFullName(adminFullName);
                admin.setRole(User.Role.ADMIN);
                admin.setActive(true);
                admin.setPassword(passwordEncoder.encode(adminPassword));
                userRepository.save(admin);
            }

            if (jobRepository.count() == 0) {
                Job job1 = new Job();
                job1.setTitle("Junior Java Developer");
                job1.setCompanyName("FIIT Technologies");
                job1.setLocation("Chennai");
                job1.setCategory("IT & Software");
                job1.setEmploymentType("Full-time");
                job1.setExperienceLevel("Fresher");
                job1.setSalary("₹3 - 5 LPA");
                job1.setDescription("Join our engineering team to build Java Spring applications.");
                job1.setResponsibilities(List.of("Develop REST APIs", "Write unit tests", "Fix application bugs"));
                job1.setQualifications(List.of("Java fundamentals", "Basic SQL knowledge"));
                job1.setSkills(List.of("Java", "Spring Boot", "MySQL"));
                job1.setBenefits(List.of("Learning budget", "Health insurance"));
                job1.setVacancies(3);
                job1.setFeatured(true);

                Job job2 = new Job();
                job2.setTitle("Frontend React Developer");
                job2.setCompanyName("Nova Digital");
                job2.setLocation("Bangalore");
                job2.setCategory("IT & Software");
                job2.setEmploymentType("Full-time");
                job2.setExperienceLevel("1-3 years");
                job2.setSalary("₹5 - 8 LPA");
                job2.setDescription("Build responsive React interfaces for recruitment products.");
                job2.setResponsibilities(List.of("Build reusable components", "Integrate REST APIs"));
                job2.setQualifications(List.of("React and JavaScript experience"));
                job2.setSkills(List.of("React", "JavaScript", "CSS"));
                job2.setBenefits(List.of("Flexible work", "Performance bonus"));
                job2.setVacancies(2);
                job2.setFeatured(true);

                jobRepository.saveAll(List.of(job1, job2));
            }

            if (courseRepository.count() == 0) {
                Course course1 = new Course();
                course1.setTitle("Java Full Stack Development");
                course1.setSlug("java-full-stack-development");
                course1.setDescription("Learn Java, Spring Boot, React and MySQL through practical projects.");
                course1.setCategory("Career Development");
                course1.setLevel("Intermediate");
                course1.setDuration("12 weeks");
                course1.setMode("Online");
                course1.setFees(14999.0);
                course1.setFeatured(true);

                Course course2 = new Course();
                course2.setTitle("React Frontend Masterclass");
                course2.setSlug("react-frontend-masterclass");
                course2.setDescription("Build modern responsive React applications.");
                course2.setCategory("Career Development");
                course2.setLevel("Beginner");
                course2.setDuration("8 weeks");
                course2.setMode("Hybrid");
                course2.setFees(9999.0);
                course2.setFeatured(true);

                courseRepository.saveAll(List.of(course1, course2));
            }
        };
    }
}

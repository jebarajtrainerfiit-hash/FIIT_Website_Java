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
import com.fiitjobs.fiit_jobs.entity.CareerService;
import com.fiitjobs.fiit_jobs.repository.CareerServiceRepository;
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
                                          CareerServiceRepository careerServiceRepository,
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

            if (jobRepository.count() < 12) {
                List<Job> jobs = new java.util.ArrayList<>(jobRepository.findAll());

                if (jobRepository.count() == 0) {
                    jobs.clear();
                }

                String[][] jobSpecs = {
                    {"Junior Java Developer", "FIIT Technologies", "Chennai", "IT & Software", "Full-time", "Fresher", "₹3 - 5 LPA", "Java,Spring Boot,MySQL"},
                    {"Frontend React Developer", "Nova Digital", "Bangalore", "IT & Software", "Full-time", "1-3 years", "₹5 - 8 LPA", "React,JavaScript,CSS"},
                    {"Python Data Analyst", "Insight Analytics", "Hyderabad", "Data & Analytics", "Full-time", "Fresher", "₹4 - 6 LPA", "Python,SQL,Excel"},
                    {"Digital Marketing Executive", "BrightBrand Media", "Mumbai", "Marketing", "Full-time", "1-3 years", "₹3 - 5 LPA", "SEO,Google Ads,Social Media"},
                    {"HR Recruiter", "PeopleFirst Solutions", "Coimbatore", "Human Resources", "Full-time", "Fresher", "₹2.5 - 4 LPA", "Recruitment,Communication,MS Excel"},
                    {"UI/UX Design Intern", "PixelCraft Studio", "Remote", "Design", "Internship", "Fresher", "₹15 - 25K/month", "Figma,Wireframes,Prototyping"},
                    {"Cyber Security Analyst", "SecureNet Labs", "Pune", "IT & Software", "Full-time", "2-4 years", "₹6 - 10 LPA", "Networking,Ethical Hacking,SOC"},
                    {"Accountant", "Meridian Finance", "Chennai", "Finance", "Full-time", "1-3 years", "₹3 - 5 LPA", "Tally,GST,Accounting"},
                    {"Sales Development Representative", "Velocity Sales", "Bangalore", "Sales", "Full-time", "Fresher", "₹4 - 7 LPA", "CRM,Cold Calling,Communication"},
                    {"Content Writer", "StoryLine Media", "Remote", "Marketing", "Remote", "Fresher", "₹3 - 4.5 LPA", "Writing,SEO,Research"},
                    {"DevOps Engineer", "CloudBridge Systems", "Hyderabad", "IT & Software", "Full-time", "3-5 years", "₹8 - 14 LPA", "AWS,Docker,Kubernetes"},
                    {"Mobile App Developer", "AppForge India", "Chennai", "IT & Software", "Full-time", "1-3 years", "₹5 - 9 LPA", "Flutter,Dart,Kotlin"}
                };

                java.util.Set<String> existingTitles = jobs.stream()
                    .map(Job::getTitle).collect(java.util.stream.Collectors.toSet());

                for (String[] spec : jobSpecs) {
                    if (existingTitles.contains(spec[0])) continue;
                    Job job = new Job();
                    job.setTitle(spec[0]);
                    job.setCompanyName(spec[1]);
                    job.setLocation(spec[2]);
                    job.setCategory(spec[3]);
                    job.setEmploymentType(spec[4]);
                    job.setExperienceLevel(spec[5]);
                    job.setSalary(spec[6]);
                    job.setDescription(spec[0] + " role at " + spec[1] + ". Work on real projects, collaborate with an experienced team, and build practical industry skills.");
                    job.setAboutCompany(spec[1] + " is a growing organization focused on quality work, learning, and career development.");
                    job.setResponsibilities(List.of("Complete assigned projects on time", "Collaborate with the team", "Follow quality and security standards"));
                    job.setQualifications(List.of("Relevant degree or practical certification", "Good communication and problem-solving skills"));
                    job.setSkills(List.of(spec[7].split(",")));
                    job.setBenefits(List.of("Learning opportunities", "Health benefits", "Flexible work culture"));
                    job.setVacancies(job.getExperienceLevel().equals("Fresher") ? 5 : 3);
                    job.setFeatured(jobs.size() < 4);
                    job.setStatus("published");
                    jobs.add(job);
                }
                jobRepository.saveAll(jobs.stream().filter(job -> job.getId() == null).toList());
            }

            if (courseRepository.count() < 10) {
                String[][] courseSpecs = {
                    {"java-full-stack-development", "Java Full Stack Development", "Career Development", "Intermediate", "12 weeks", "Online", "14999", "code"},
                    {"react-frontend-masterclass", "React Frontend Masterclass", "Web Development", "Beginner", "8 weeks", "Hybrid", "9999", "react"},
                    {"python-data-analytics", "Python for Data Analytics", "Data Science", "Beginner", "10 weeks", "Online", "11999", "chart"},
                    {"digital-marketing-pro", "Digital Marketing Professional", "Marketing", "Intermediate", "8 weeks", "Hybrid", "8999", "megaphone"},
                    {"ui-ux-design-foundation", "UI/UX Design Foundation", "Design", "Beginner", "10 weeks", "Online", "10999", "palette"},
                    {"aws-cloud-practitioner", "AWS Cloud Practitioner", "Cloud Computing", "Beginner", "6 weeks", "Online", "7999", "cloud"},
                    {"cyber-security-essentials", "Cyber Security Essentials", "Cyber Security", "Intermediate", "10 weeks", "Hybrid", "12999", "shield"},
                    {"advanced-java-spring", "Advanced Java & Spring Boot", "Software Development", "Advanced", "10 weeks", "Online", "13999", "code"},
                    {"devops-engineering", "DevOps Engineering Bootcamp", "DevOps", "Advanced", "12 weeks", "Hybrid", "15999", "server"},
                    {"hr-recruitment-skills", "HR and Recruitment Skills", "Human Resources", "Beginner", "6 weeks", "Online", "6999", "users"}
                };

                java.util.Set<String> existingSlugs = courseRepository.findAll().stream()
                    .map(Course::getSlug).collect(java.util.stream.Collectors.toSet());
                java.util.List<Course> newCourses = new java.util.ArrayList<>();

                for (String[] spec : courseSpecs) {
                    if (existingSlugs.contains(spec[0])) continue;
                    Course course = new Course();
                    course.setSlug(spec[0]);
                    course.setTitle(spec[1]);
                    course.setDescription("Practical, mentor-led training in " + spec[1] + " with projects and career guidance.");
                    course.setCategory(spec[2]);
                    course.setLevel(spec[3]);
                    course.setDuration(spec[4]);
                    course.setMode(spec[5]);
                    course.setFees(Double.parseDouble(spec[6]));
                    course.setIcon(spec[7]);
                    course.setFeatured(newCourses.size() < 4);
                    course.setStatus("published");
                    newCourses.add(course);
                }
                courseRepository.saveAll(newCourses);
            }

            if (careerServiceRepository.count() == 0) {
                String[][] services = {
                    {"resume-building", "Resume Building", "Create a clear, ATS-ready resume that highlights your strengths.", "Get a professionally structured resume tailored to your target roles.", "file"},
                    {"career-guidance", "Career Guidance", "Choose the right career path with one-to-one expert guidance.", "Plan your next career move with practical advice and an actionable roadmap.", "compass"},
                    {"interview-preparation", "Interview Preparation", "Build confidence through realistic interview practice.", "Prepare answers, communication, and role-specific interview strategies.", "users"}
                };
                java.util.List<CareerService> seededServices = new java.util.ArrayList<>();
                for (String[] spec : services) {
                    CareerService service = new CareerService();
                    service.setSlug(spec[0]); service.setTitle(spec[1]); service.setShortDescription(spec[2]); service.setDescription(spec[3]); service.setIcon(spec[4]);
                    service.setBenefits(List.of("Practical expert support", "Clear next steps", "Career-focused advice"));
                    service.setFeatures(List.of("One-to-one guidance", "Personalized recommendations", "Actionable feedback"));
                    service.setProcess(List.of("Share your goals", "Meet an expert", "Receive feedback", "Take the next step"));
                    seededServices.add(service);
                }
                careerServiceRepository.saveAll(seededServices);
            }

            int studentNumber = 1;
            long studentCount = userRepository.countByRole(User.Role.STUDENT);
            while (studentCount < 20) {
                String studentEmail = "student" + studentNumber + "@fiitjobs.com";
                if (!userRepository.existsByEmail(studentEmail)) {
                    User student = new User();
                    student.setFullName("FIIT Student " + studentNumber);
                    student.setEmail(studentEmail);
                    student.setPhone("987650" + String.format("%04d", studentNumber));
                    student.setRole(User.Role.STUDENT);
                    student.setActive(true);
                    student.setPassword(passwordEncoder.encode("Student@123"));
                    userRepository.save(student);
                    studentCount++;
                }
                studentNumber++;
            }
        };
    }
}

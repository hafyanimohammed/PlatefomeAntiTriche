package com.example.demo;

import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create default Professor if not exists
        if (!userRepository.findByUsername("prof").isPresent()) {
            User prof = new User();
            prof.setUsername("prof");
            prof.setPassword(passwordEncoder.encode("prof123"));
            prof.setRole("PROFESSOR");
            prof.setFullName("Professeur Test");
            prof.setProfileCompleted(true);
            userRepository.save(prof);
            System.out.println("Default professor created: prof / prof123");
        }

        // Create default Student if not exists
        if (!userRepository.findByUsername("student").isPresent()) {
            User student = new User();
            student.setUsername("student");
            student.setPassword(passwordEncoder.encode("student123"));
            student.setRole("STUDENT");
            student.setFullName("Etudiant Test");
            student.setProfileCompleted(true);
            userRepository.save(student);
            System.out.println("Default student created: student / student123");
        }
    }
}

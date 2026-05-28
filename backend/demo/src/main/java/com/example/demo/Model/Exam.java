package com.example.demo.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exams")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Exam {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    private String description;
    
    @Column(unique = true, nullable = false)
    private String roomCode;
    
    @Column(nullable = false)
    private boolean published = false;
    
    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Question> questions = new ArrayList<>();
    
    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Submission> submissions = new ArrayList<>();
    
    // Nouveaux champs pour Timer et Scoring
    @Column(name = "timer_type")
    private String timerType = "GLOBAL"; // "GLOBAL" ou "PER_QUESTION"
    
    @Column(name = "duration")
    private Integer duration = 3600; // en secondes (ex: 3600 pour 1h)
    
    @Column(name = "scoring_system")
    private String scoringSystem = "STANDARD"; // "STANDARD" ou "CANADIAN"
    
    @Column(name = "penalty_factor")
    private Double penaltyFactor = 0.0; // ex: 0.25, 0.5, 1.0 pour le système canadien
    
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

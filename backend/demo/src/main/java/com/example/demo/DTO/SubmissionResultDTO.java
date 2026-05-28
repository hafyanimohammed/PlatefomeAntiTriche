package com.example.demo.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionResultDTO {
    private Long id;
    private String studentName;
    private Double score;
    private Integer totalQuestions;
    private LocalDateTime submittedAt;
}

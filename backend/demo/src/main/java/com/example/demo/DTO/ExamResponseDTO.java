package com.example.demo.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String roomCode;
    private boolean published;
    private String timerType;
    private Integer duration;
    private String scoringSystem;
    private Double penaltyFactor;
    private List<QuestionResponseDTO> questions;
}

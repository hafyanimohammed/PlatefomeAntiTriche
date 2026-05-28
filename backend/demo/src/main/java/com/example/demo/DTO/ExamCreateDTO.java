package com.example.demo.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamCreateDTO {
    private String title;
    private String description;
    private String timerType = "GLOBAL";
    private Integer duration = 3600;
    private String scoringSystem = "STANDARD";
    private Double penaltyFactor = 0.0;
    private List<QuestionDTO> questions;
}

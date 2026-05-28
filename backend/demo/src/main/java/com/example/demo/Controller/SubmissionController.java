package com.example.demo.Controller;

import com.example.demo.DTO.SubmissionDTO;
import com.example.demo.DTO.SubmissionResultDTO;
import com.example.demo.Model.Submission;
import com.example.demo.Service.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {
    
    @Autowired
    private SubmissionService submissionService;
    
    @PostMapping
    public ResponseEntity<Submission> submitExam(@RequestBody SubmissionDTO dto) {
        Submission submission = submissionService.submitExam(dto);
        return ResponseEntity.ok(submission);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<SubmissionResultDTO> getSubmissionResult(@PathVariable Long id) {
        SubmissionResultDTO result = submissionService.getSubmissionResult(id);
        return ResponseEntity.ok(result);
    }
}

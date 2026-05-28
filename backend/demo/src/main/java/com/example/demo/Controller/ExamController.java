package com.example.demo.Controller;

import com.example.demo.DTO.ExamCreateDTO;
import com.example.demo.DTO.ExamResponseDTO;
import com.example.demo.Model.Exam;
import com.example.demo.Model.Submission;
import com.example.demo.Service.ExamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/exams")
public class ExamController {
    
    @Autowired
    private ExamService examService;
    
    @PostMapping
    public ResponseEntity<Exam> createExam(@RequestBody ExamCreateDTO dto) {
        Exam exam = examService.createExam(dto);
        return ResponseEntity.ok(exam);
    }
    
    @GetMapping
    public ResponseEntity<List<Exam>> getAllExams() {
        List<Exam> exams = examService.getAllExams();
        return ResponseEntity.ok(exams);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ExamResponseDTO> getExamById(@PathVariable Long id) {
        Exam exam = examService.getExamById(id);
        ExamResponseDTO responseDTO = examService.convertToResponseDTO(exam, true);
        return ResponseEntity.ok(responseDTO);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Exam> updateExam(@PathVariable Long id, @RequestBody ExamCreateDTO dto) {
        Exam exam = examService.updateExam(id, dto);
        return ResponseEntity.ok(exam);
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<Exam> publishExam(@PathVariable Long id) {
        Exam exam = examService.publishExam(id);
        return ResponseEntity.ok(exam);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExam(@PathVariable Long id) {
        examService.deleteExam(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/room/{roomCode}")
    public ResponseEntity<ExamResponseDTO> getExamByRoomCode(@PathVariable String roomCode) {
        Exam exam = examService.getExamByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Exam not found with room code: " + roomCode));
        
        if (!exam.isPublished()) {
            throw new RuntimeException("Exam is not published yet");
        }
        
        ExamResponseDTO responseDTO = examService.convertToResponseDTO(exam, false);
        return ResponseEntity.ok(responseDTO);
    }
    
    @GetMapping("/{id}/submissions")
    public ResponseEntity<List<Submission>> getSubmissions(@PathVariable Long id) {
        List<Submission> submissions = examService.getSubmissionsByExamId(id);
        return ResponseEntity.ok(submissions);
    }
}

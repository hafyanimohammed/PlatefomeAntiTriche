package com.example.demo.Service;

import com.example.demo.DTO.*;
import com.example.demo.Model.*;
import com.example.demo.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubmissionService {
    
    @Autowired
    private SubmissionRepository submissionRepository;
    
    @Autowired
    private ExamRepository examRepository;
    
    @Autowired
    private QuestionRepository questionRepository;
    
    @Autowired
    private OptionRepository optionRepository;
    
    public Submission submitExam(SubmissionDTO dto) {
        Exam exam = examRepository.findByRoomCode(dto.getRoomCode())
                .orElseThrow(() -> new RuntimeException("Exam not found with room code: " + dto.getRoomCode()));
        
        if (!exam.isPublished()) {
            throw new RuntimeException("Exam is not published yet");
        }
        
        Submission submission = new Submission();
        submission.setExam(exam);
        submission.setStudentName(dto.getStudentName());
        
        if (dto.getAnswers() != null) {
            for (AnswerDTO answerDTO : dto.getAnswers()) {
                Answer answer = new Answer();
                answer.setSubmission(submission);
                
                Question question = questionRepository.findById(answerDTO.getQuestionId())
                        .orElseThrow(() -> new RuntimeException("Question not found with id: " + answerDTO.getQuestionId()));
                answer.setQuestion(question);
                
                if (answerDTO.getSelectedOptionId() != null) {
                    Option option = optionRepository.findById(answerDTO.getSelectedOptionId())
                            .orElseThrow(() -> new RuntimeException("Option not found with id: " + answerDTO.getSelectedOptionId()));
                    answer.setSelectedOption(option);
                }
                
                submission.getAnswers().add(answer);
            }
        }
        
        // Calculate score
        double score = calculateScore(submission, exam);
        submission.setScore(score);
        
        return submissionRepository.save(submission);
    }
    
    public double calculateScore(Submission submission, Exam exam) {
        if (exam.getQuestions().isEmpty()) {
            return 0.0;
        }
        
        long correctAnswers = 0;
        long incorrectAnswers = 0;
        for (Answer answer : submission.getAnswers()) {
            if (answer.getSelectedOption() != null) {
                if (answer.getSelectedOption().isCorrect()) {
                    correctAnswers++;
                } else {
                    incorrectAnswers++;
                }
            }
        }
        
        if ("CANADIAN".equalsIgnoreCase(exam.getScoringSystem())) {
            double penalty = exam.getPenaltyFactor() != null ? exam.getPenaltyFactor() : 1.0;
            // The score shouldn't be negative for the whole exam normally, but let's keep it max(0) just in case
            return Math.max(0.0, correctAnswers - (incorrectAnswers * penalty));
        }
        
        return (double) correctAnswers;
    }
    
    public SubmissionResultDTO getSubmissionResult(Long submissionId) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with id: " + submissionId));
        
        long totalQuestions = submission.getExam().getQuestions().size();
        
        SubmissionResultDTO resultDTO = new SubmissionResultDTO();
        resultDTO.setId(submission.getId());
        resultDTO.setStudentName(submission.getStudentName());
        resultDTO.setScore(submission.getScore());
        resultDTO.setTotalQuestions((int) totalQuestions);
        resultDTO.setSubmittedAt(submission.getSubmittedAt());
        
        return resultDTO;
    }
    
    public List<Submission> getSubmissionsForExam(Long examId) {
        return submissionRepository.findByExamId(examId);
    }
}

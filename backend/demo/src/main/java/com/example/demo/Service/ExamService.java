package com.example.demo.Service;

import com.example.demo.DTO.*;
import com.example.demo.Model.*;
import com.example.demo.Repository.ExamRepository;
import com.example.demo.Repository.QuestionRepository;
import com.example.demo.Repository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ExamService {
    
    @Autowired
    private ExamRepository examRepository;
    
    @Autowired
    private QuestionRepository questionRepository;
    
    @Autowired
    private SubmissionRepository submissionRepository;
    
    @Autowired
    private com.example.demo.Repository.ExamInfractionRepository examInfractionRepository;
    
    private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int ROOM_CODE_LENGTH = 6;
    private static final SecureRandom random = new SecureRandom();
    
    public Exam createExam(ExamCreateDTO dto) {
        Exam exam = new Exam();
        exam.setTitle(dto.getTitle());
        exam.setDescription(dto.getDescription());
        exam.setTimerType(dto.getTimerType() != null ? dto.getTimerType() : "GLOBAL");
        exam.setDuration(dto.getDuration() != null ? dto.getDuration() : 3600);
        exam.setScoringSystem(dto.getScoringSystem() != null ? dto.getScoringSystem() : "STANDARD");
        exam.setPenaltyFactor(dto.getPenaltyFactor() != null ? dto.getPenaltyFactor() : 0.0);
        exam.setPublished(false);
        exam.setRoomCode("DRAFT"); // Temporary, will be updated on publish
        
        addQuestionsFromDto(exam, dto);
        
        return examRepository.save(exam);
    }

    private void addQuestionsFromDto(Exam exam, ExamCreateDTO dto) {
        if (dto.getQuestions() == null) {
            return;
        }
        int index = 0;
        for (QuestionDTO questionDTO : dto.getQuestions()) {
            Question question = new Question();
            question.setText(questionDTO.getText());
            question.setImage(questionDTO.getImage());
            question.setExam(exam);
            question.setOrderIndex(questionDTO.getOrderIndex() != null ? questionDTO.getOrderIndex() : index);

            if (questionDTO.getOptions() != null) {
                for (OptionDTO optionDTO : questionDTO.getOptions()) {
                    Option option = new Option();
                    option.setText(optionDTO.getText());
                    option.setCorrect(optionDTO.isCorrect());
                    option.setQuestion(question);
                    question.getOptions().add(option);
                }
            }

            exam.getQuestions().add(question);
            index++;
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public Exam updateExam(Long examId, ExamCreateDTO dto) {
        Exam exam = getExamById(examId);

        if (exam.isPublished()) {
            throw new RuntimeException("Cannot edit a published exam");
        }

        exam.setTitle(dto.getTitle());
        exam.setDescription(dto.getDescription());
        exam.setTimerType(dto.getTimerType() != null ? dto.getTimerType() : "GLOBAL");
        exam.setDuration(dto.getDuration() != null ? dto.getDuration() : 3600);
        exam.setScoringSystem(dto.getScoringSystem() != null ? dto.getScoringSystem() : "STANDARD");
        exam.setPenaltyFactor(dto.getPenaltyFactor() != null ? dto.getPenaltyFactor() : 0.0);

        exam.getQuestions().clear();
        addQuestionsFromDto(exam, dto);

        return examRepository.save(exam);
    }
    
    public Exam publishExam(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + examId));
        
        if (exam.isPublished()) {
            throw new RuntimeException("Exam is already published");
        }
        
        String roomCode;
        do {
            roomCode = generateRoomCode();
        } while (examRepository.findByRoomCode(roomCode).isPresent());
        
        exam.setPublished(true);
        exam.setRoomCode(roomCode);
        
        return examRepository.save(exam);
    }
    
    public Optional<Exam> getExamByRoomCode(String roomCode) {
        return examRepository.findByRoomCode(roomCode);
    }
    
    public Exam getExamById(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
    }
    
    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }
    
    @org.springframework.transaction.annotation.Transactional
    public void deleteExam(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        
        // Delete associated infractions by room code
        if (exam.getRoomCode() != null && !exam.getRoomCode().equals("DRAFT")) {
            examInfractionRepository.deleteByRoomCode(exam.getRoomCode());
        }
        
        // Delete all submissions associated with the exam
        submissionRepository.deleteByExamId(id);
        
        // Now delete the exam itself
        examRepository.deleteById(id);
    }
    
    public List<Submission> getSubmissionsByExamId(Long examId) {
        return submissionRepository.findByExamId(examId);
    }
    
    public ExamResponseDTO convertToResponseDTO(Exam exam, boolean includeCorrectAnswers) {
        ExamResponseDTO responseDTO = new ExamResponseDTO();
        responseDTO.setId(exam.getId());
        responseDTO.setTitle(exam.getTitle());
        responseDTO.setDescription(exam.getDescription());
        responseDTO.setRoomCode(exam.getRoomCode());
        responseDTO.setPublished(exam.isPublished());
        responseDTO.setTimerType(exam.getTimerType());
        responseDTO.setDuration(exam.getDuration());
        responseDTO.setScoringSystem(exam.getScoringSystem());
        responseDTO.setPenaltyFactor(exam.getPenaltyFactor());
        
        List<QuestionResponseDTO> questionDTOs = exam.getQuestions().stream()
                .map(question -> convertQuestionToDTO(question, includeCorrectAnswers))
                .collect(Collectors.toList());
        
        responseDTO.setQuestions(questionDTOs);
        return responseDTO;
    }
    
    private QuestionResponseDTO convertQuestionToDTO(Question question, boolean includeCorrectAnswers) {
        QuestionResponseDTO questionDTO = new QuestionResponseDTO();
        questionDTO.setId(question.getId());
        questionDTO.setText(question.getText());
        questionDTO.setImage(question.getImage());
        questionDTO.setOrderIndex(question.getOrderIndex());
        
        List<OptionResponseDTO> optionDTOs = question.getOptions().stream()
                .map(option -> {
                    OptionResponseDTO optionDTO = new OptionResponseDTO();
                    optionDTO.setId(option.getId());
                    optionDTO.setText(option.getText());
                    if (includeCorrectAnswers) {
                        optionDTO.setCorrect(option.isCorrect());
                    }
                    return optionDTO;
                })
                .collect(Collectors.toList());
        
        questionDTO.setOptions(optionDTOs);
        return questionDTO;
    }
    
    private String generateRoomCode() {
        StringBuilder code = new StringBuilder(ROOM_CODE_LENGTH);
        for (int i = 0; i < ROOM_CODE_LENGTH; i++) {
            code.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
        }
        return code.toString();
    }
}

package com.example.demo.Controller;

import com.example.demo.DTO.InfractionDTO;
import com.example.demo.Model.ExamInfraction;
import com.example.demo.Repository.ExamInfractionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/infractions")
public class InfractionController {

    @Autowired
    private ExamInfractionRepository infractionRepository;

    @PostMapping
    public ResponseEntity<?> recordInfraction(@RequestBody InfractionDTO request) {
        ExamInfraction infraction = new ExamInfraction();
        infraction.setRoomCode(request.getRoomCode());
        infraction.setStudentName(request.getStudentName());
        infraction.setInfractionType(request.getInfractionType());
        
        infractionRepository.save(infraction);
        
        return ResponseEntity.ok().body("Infraction recorded successfully");
    }

    @GetMapping("/{roomCode}/{studentName}")
    public ResponseEntity<List<ExamInfraction>> getStudentInfractions(
            @PathVariable String roomCode, 
            @PathVariable String studentName) {
        
        List<ExamInfraction> infractions = infractionRepository.findByRoomCodeAndStudentNameOrderByTimestampAsc(roomCode, studentName);
        return ResponseEntity.ok(infractions);
    }

    @GetMapping("/exam/{roomCode}")
    public ResponseEntity<List<ExamInfraction>> getAllExamInfractions(@PathVariable String roomCode) {
        List<ExamInfraction> infractions = infractionRepository.findByRoomCodeOrderByStudentNameAscTimestampAsc(roomCode);
        return ResponseEntity.ok(infractions);
    }
}

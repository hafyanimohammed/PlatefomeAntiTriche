package com.example.demo.Repository;

import com.example.demo.Model.ExamInfraction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ExamInfractionRepository extends JpaRepository<ExamInfraction, Long> {
    List<ExamInfraction> findByRoomCodeAndStudentNameOrderByTimestampAsc(String roomCode, String studentName);
    List<ExamInfraction> findByRoomCodeOrderByStudentNameAscTimestampAsc(String roomCode);
    
    @Transactional
    void deleteByRoomCode(String roomCode);
}

package com.example.backend.controllers;

import com.example.backend.dto.DoubtRequest;
import com.example.backend.models.Doubt;
import com.example.backend.services.DoubtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doubts")
public class DoubtController {

    @Autowired
    private DoubtService doubtService;

    @PostMapping
    public ResponseEntity<Doubt> postDoubt(@RequestBody DoubtRequest request) {
        return ResponseEntity.ok(doubtService.postDoubt(request));
    }

    @GetMapping
    public ResponseEntity<List<Doubt>> getAllDoubts() {
        return ResponseEntity.ok(doubtService.getAllDoubts());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Doubt>> getDoubtsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(doubtService.getDoubtsByStudent(studentId));
    }

    @GetMapping("/mentor/{mentorId}")
    public ResponseEntity<List<Doubt>> getDoubtsForMentor(@PathVariable Long mentorId) {
        return ResponseEntity.ok(doubtService.getDoubtsForMentor(mentorId));
    }
}

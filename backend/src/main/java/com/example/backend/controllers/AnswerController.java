package com.example.backend.controllers;

import com.example.backend.dto.AnswerRequest;
import com.example.backend.models.Answer;
import com.example.backend.services.AnswerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/answers")
public class AnswerController {

    @Autowired
    private AnswerService answerService;

    @PostMapping
    public ResponseEntity<Answer> postAnswer(@RequestBody AnswerRequest request) {
        return ResponseEntity.ok(answerService.postAnswer(request));
    }

    @GetMapping("/doubt/{doubtId}")
    public ResponseEntity<List<Answer>> getAnswersForDoubt(@PathVariable Long doubtId) {
        return ResponseEntity.ok(answerService.getAnswersForDoubt(doubtId));
    }
}

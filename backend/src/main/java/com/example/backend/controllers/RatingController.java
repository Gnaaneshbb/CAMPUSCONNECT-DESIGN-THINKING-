package com.example.backend.controllers;

import com.example.backend.models.*;
import com.example.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    @Autowired
    private RatingRepository answerRatingRepository;

    @Autowired
    private UserRatingRepository userRatingRepository;

    @Autowired
    private ClassroomRatingRepository classroomRatingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private AnswerRepository answerRepository;

    @PostMapping("/answer/{answerId}")
    public ResponseEntity<?> rateAnswer(@PathVariable Long answerId, @RequestBody Map<String, Object> body) {
        try {
            Integer score = (Integer) body.get("score");
            String feedback = (String) body.get("feedback");

            Answer answer = answerRepository.findById(answerId)
                    .orElseThrow(() -> new RuntimeException("Answer not found"));

            Rating rating = new Rating();
            rating.setAnswer(answer);
            rating.setScore(score);
            rating.setFeedback(feedback);
            answerRatingRepository.save(rating);

            // Award points to the mentor who gave the answer
            User mentor = answer.getMentor();
            mentor.setPoints((mentor.getPoints() == null ? 0 : mentor.getPoints()) + score);
            userRepository.save(mentor);

            return ResponseEntity.ok(Map.of("message", "Answer rated successfully", "newPoints", mentor.getPoints()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/user/{mentorId}")
    public ResponseEntity<?> rateMentor(@PathVariable Long mentorId, @RequestParam Long studentId, @RequestBody Map<String, Object> body) {
        try {
            Integer score = (Integer) body.get("score");
            String feedback = (String) body.get("feedback");

            User mentor = userRepository.findById(mentorId)
                    .orElseThrow(() -> new RuntimeException("Mentor not found"));
            User student = userRepository.findById(studentId)
                    .orElseThrow(() -> new RuntimeException("Student not found"));

            UserRating rating = new UserRating();
            rating.setMentor(mentor);
            rating.setStudent(student);
            rating.setScore(score);
            rating.setFeedback(feedback);
            userRatingRepository.save(rating);

            // Award points to the mentor
            mentor.setPoints((mentor.getPoints() == null ? 0 : mentor.getPoints()) + score);
            userRepository.save(mentor);

            return ResponseEntity.ok(Map.of("message", "Mentor rated successfully", "newPoints", mentor.getPoints()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/classroom/{classroomId}")
    public ResponseEntity<?> rateClassroom(@PathVariable Long classroomId, @RequestParam Long studentId, @RequestBody Map<String, Object> body) {
        try {
            Integer score = (Integer) body.get("score");
            String feedback = (String) body.get("feedback");

            Classroom classroom = classroomRepository.findById(classroomId)
                    .orElseThrow(() -> new RuntimeException("Classroom not found"));
            User student = userRepository.findById(studentId)
                    .orElseThrow(() -> new RuntimeException("Student not found"));

            // Check if already rated
            if (classroomRatingRepository.findByClassroomIdAndStudentId(classroomId, studentId).isPresent()) {
                return ResponseEntity.badRequest().body("You have already rated this classroom.");
            }

            ClassroomRating rating = new ClassroomRating();
            rating.setClassroom(classroom);
            rating.setStudent(student);
            rating.setScore(score);
            rating.setFeedback(feedback);
            classroomRatingRepository.save(rating);

            // Update average rating
            List<ClassroomRating> allRatings = classroomRatingRepository.findByClassroomId(classroomId);
            double totalScore = allRatings.stream().mapToInt(ClassroomRating::getScore).sum();
            int count = allRatings.size();
            double avg = totalScore / count;
            
            classroom.setAverageRating(avg);
            classroom.setRatingCount(count);
            classroomRepository.save(classroom);

            return ResponseEntity.ok(Map.of("message", "Classroom rated successfully", "averageRating", avg));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

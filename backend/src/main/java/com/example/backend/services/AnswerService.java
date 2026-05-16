package com.example.backend.services;

import com.example.backend.dto.AnswerRequest;
import com.example.backend.models.Answer;
import com.example.backend.models.Doubt;
import com.example.backend.models.User;
import com.example.backend.repositories.AnswerRepository;
import com.example.backend.repositories.DoubtRepository;
import com.example.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnswerService {

    @Autowired
    private AnswerRepository answerRepository;

    @Autowired
    private DoubtRepository doubtRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RewardService rewardService;

    @Autowired
    private EmailService emailService;

    public Answer postAnswer(AnswerRequest request) {
        Doubt doubt = doubtRepository.findById(request.getDoubtId())
                .orElseThrow(() -> new RuntimeException("Doubt not found"));

        User mentor = userRepository.findById(request.getMentorId())
                .orElseThrow(() -> new RuntimeException("Mentor not found"));

        Answer answer = new Answer();
        answer.setDoubt(doubt);
        answer.setMentor(mentor);
        answer.setAnswerText(request.getAnswerText());

        // Update doubt status
        doubt.setStatus("RESOLVED");
        doubtRepository.save(doubt);

        // Award points to mentor
        rewardService.awardPoints(mentor.getId(), 10); // 10 points per answer

        Answer savedAnswer = answerRepository.save(answer);

        // Send email notification to the student
        if (doubt.getStudent() != null && doubt.getStudent().getEmail() != null) {
            emailService.sendAnswerNotification(
                doubt.getStudent().getEmail(),
                doubt.getStudent().getName(),
                doubt.getTitle(),
                mentor.getName(),
                savedAnswer.getAnswerText()
            );
        }

        return savedAnswer;
    }

    public List<Answer> getAnswersForDoubt(Long doubtId) {
        return answerRepository.findByDoubt_Id(doubtId);
    }
}

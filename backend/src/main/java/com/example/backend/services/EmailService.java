package com.example.backend.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Async
    public void sendAnswerNotification(String toEmail, String studentName, String doubtTitle, String mentorName, String answerText) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("campusconnect@example.com"); // Replaced by actual config in application.properties if spring.mail.username is set
            message.setTo(toEmail);
            message.setSubject("Your doubt has been answered!");
            
            String body = String.format("Hello %s,\n\nMentor %s has just answered your doubt titled \"%s\".\n\nAnswer:\n%s\n\nLog in to CampusConnect to view and rate this answer!\n\nBest regards,\nCampusConnect Team", 
                    studentName, mentorName, doubtTitle, answerText);
                    
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + toEmail + ": " + e.getMessage());
        }
    }

    @Async
    public void sendChatMessageNotification(String toEmail, String recipientName, String senderName, String messageText) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("campusconnect@example.com");
            message.setTo(toEmail);
            message.setSubject("New message from " + senderName + " on CampusConnect");
            
            String body = String.format("Hello %s,\n\nYou have received a new message from %s:\n\n\"%s\"\n\nLog in to CampusConnect to reply!\n\nBest regards,\nCampusConnect Team", 
                    recipientName, senderName, messageText);
                    
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send chat email to " + toEmail + ": " + e.getMessage());
        }
    }
}

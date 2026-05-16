package com.example.backend.models;

import javax.persistence.*;

@Entity
@Table(name = "chat_rooms")
public class ChatRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "junior_id", nullable = false)
    private User junior;

    @ManyToOne
    @JoinColumn(name = "senior_id", nullable = false)
    private User senior;

    public ChatRoom() {}

    public ChatRoom(User junior, User senior) {
        this.junior = junior;
        this.senior = senior;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getJunior() { return junior; }
    public void setJunior(User junior) { this.junior = junior; }
    public User getSenior() { return senior; }
    public void setSenior(User senior) { this.senior = senior; }
}

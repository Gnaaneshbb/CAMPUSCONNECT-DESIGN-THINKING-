package com.example.backend.models;

import javax.persistence.*;

@Entity
@Table(name = "materials")
public class Material {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "module_id")
    private Module module;

    @Column(nullable = false)
    private String title;

    private String fileUrl;
    private String videoLink;

    // e.g., PDF, VIDEO, NOTE
    private String type;

    // Constructors
    public Material() {}

    public Material(Module module, String title, String fileUrl, String videoLink, String type) {
        this.module = module;
        this.title = title;
        this.fileUrl = fileUrl;
        this.videoLink = videoLink;
        this.type = type;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
    public String getVideoLink() { return videoLink; }
    public void setVideoLink(String videoLink) { this.videoLink = videoLink; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}

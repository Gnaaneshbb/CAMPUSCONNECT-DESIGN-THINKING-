package com.example.backend.dto;

public class AuthRequest {
    private String email;
    private String password;
    
    // For registration
    private String name;
    private String role;
    private String department;
    private String domain;
    private Integer year;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getDomain() { return domain; }
    public void setDomain(String domain) { this.domain = domain; }
    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }
}

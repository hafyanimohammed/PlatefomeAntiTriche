package com.example.demo.DTO;

public class AuthResponse {
    private String token;
    private String username;
    private String role;
    private boolean profileCompleted;
    private Long userId;
    
    public AuthResponse() {}
    
    public AuthResponse(String token, String username, String role, boolean profileCompleted, Long userId) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.profileCompleted = profileCompleted;
        this.userId = userId;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getRole() {
        return role;
    }
    
    public void setRole(String role) {
        this.role = role;
    }
    
    public boolean isProfileCompleted() {
        return profileCompleted;
    }
    
    public void setProfileCompleted(boolean profileCompleted) {
        this.profileCompleted = profileCompleted;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
}

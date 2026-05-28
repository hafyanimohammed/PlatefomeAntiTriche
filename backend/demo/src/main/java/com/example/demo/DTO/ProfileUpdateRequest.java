package com.example.demo.DTO;

public class ProfileUpdateRequest {
    private String cin;
    private String profilePhoto;
    
    public ProfileUpdateRequest() {}
    
    public String getCin() {
        return cin;
    }
    
    public void setCin(String cin) {
        this.cin = cin;
    }
    
    public String getProfilePhoto() {
        return profilePhoto;
    }
    
    public void setProfilePhoto(String profilePhoto) {
        this.profilePhoto = profilePhoto;
    }
}

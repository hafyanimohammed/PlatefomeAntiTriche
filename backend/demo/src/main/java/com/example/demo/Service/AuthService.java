package com.example.demo.Service;

import com.example.demo.DTO.AuthResponse;
import com.example.demo.DTO.LoginRequest;
import com.example.demo.DTO.ProfileUpdateRequest;
import com.example.demo.DTO.RegisterRequest;
import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.Security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setFullName(request.getFullName());
        user.setProfileCompleted(false);
        
        userRepository.save(user);
        
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
        
        return new AuthResponse(
            token,
            user.getUsername(),
            user.getRole(),
            user.isProfileCompleted(),
            user.getId()
        );
    }
    
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }
        
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
        
        return new AuthResponse(
            token,
            user.getUsername(),
            user.getRole(),
            user.isProfileCompleted(),
            user.getId()
        );
    }
    
    public User updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (request.getCin() != null && !request.getCin().trim().isEmpty()) {
            user.setCin(request.getCin());
        }
        
        if (request.getProfilePhoto() != null) {
            user.setProfilePhoto(request.getProfilePhoto());
        }
        
        user.setProfileCompleted(true);
        userRepository.save(user);
        
        return user;
    }
    
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    /**
     * Finds or creates user from Google OAuth2 (subject + email).
     * {@code requestedRole} applies only when creating a new account.
     */
    public AuthResponse loginOrRegisterWithGoogle(String googleSubject, String email, String fullName,
                                                  String requestedRole) {
        String emailNorm = email.trim().toLowerCase(java.util.Locale.ROOT);
        java.util.Optional<User> byGoogle = userRepository.findByGoogleSubject(googleSubject);
        if (byGoogle.isPresent()) {
            return toAuthResponse(byGoogle.get());
        }
        
        java.util.Optional<User> byEmail = userRepository.findByUsername(emailNorm);
        if (byEmail.isPresent()) {
            User existing = byEmail.get();
            if (existing.getGoogleSubject() != null && !existing.getGoogleSubject().equals(googleSubject)) {
                throw new RuntimeException("Ce compte e-mail est déjà lié à un autre compte Google.");
            }
            existing.setGoogleSubject(googleSubject);
            if (fullName != null && !fullName.isBlank()) {
                existing.setFullName(fullName);
            }
            userRepository.save(existing);
            return toAuthResponse(existing);
        }
        
        String role = ("PROFESSOR".equals(requestedRole) || "STUDENT".equals(requestedRole))
                ? requestedRole : "STUDENT";
        
        User user = new User();
        user.setUsername(emailNorm);
        user.setGoogleSubject(googleSubject);
        user.setPassword(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
        user.setRole(role);
        user.setFullName((fullName != null && !fullName.isBlank()) ? fullName : email);
        user.setProfileCompleted(false);
        userRepository.save(user);
        
        return toAuthResponse(user);
    }
    
    private AuthResponse toAuthResponse(User user) {
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
        return new AuthResponse(
                token,
                user.getUsername(),
                user.getRole(),
                user.isProfileCompleted(),
                user.getId()
        );
    }
}

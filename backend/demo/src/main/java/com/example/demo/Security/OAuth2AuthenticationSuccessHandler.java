package com.example.demo.Security;

import com.example.demo.DTO.AuthResponse;
import com.example.demo.Service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;

    @Value("${app.oauth2.frontend-callback-url:http://localhost:5173/oauth/callback}")
    private String frontendCallbackUrl;

    public OAuth2AuthenticationSuccessHandler(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                          Authentication authentication) throws IOException, ServletException {
        if (!(authentication.getPrincipal() instanceof OAuth2User oauth2User)) {
            response.sendRedirect(errorRedirect("oauth_principal"));
            return;
        }

        String sub = oauth2User.getAttribute("sub");
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");

        if (email == null || email.isBlank()) {
            response.sendRedirect(errorRedirect("oauth_email"));
            return;
        }
        if (sub == null || sub.isBlank()) {
            response.sendRedirect(errorRedirect("oauth_sub"));
            return;
        }

        String signupRole = "STUDENT";
        var session = request.getSession(false);
        if (session != null) {
            Object roleAttr = session.getAttribute("OAUTH2_SIGNUP_ROLE");
            if (roleAttr instanceof String s && ("PROFESSOR".equals(s) || "STUDENT".equals(s))) {
                signupRole = s;
            }
            session.removeAttribute("OAUTH2_SIGNUP_ROLE");
        }

        try {
            AuthResponse auth = authService.loginOrRegisterWithGoogle(sub, email,
                    (name != null && !name.isBlank()) ? name : email, signupRole);
            String tokenEnc = URLEncoder.encode(auth.getToken(), StandardCharsets.UTF_8);
            String userEnc = URLEncoder.encode(auth.getUsername(), StandardCharsets.UTF_8);
            String hash = String.format(
                    "token=%s&userId=%s&username=%s&role=%s&profileCompleted=%s",
                    tokenEnc,
                    auth.getUserId(),
                    userEnc,
                    auth.getRole(),
                    auth.isProfileCompleted()
            );
            response.sendRedirect(frontendCallbackUrl + "#" + hash);
        } catch (Exception e) {
            response.sendRedirect(errorRedirect("oauth_failed"));
        }
    }

    private String errorRedirect(String code) {
        String base = frontendCallbackUrl;
        int i = base.indexOf("/oauth/callback");
        String loginBase = i >= 0 ? base.substring(0, i) : "http://localhost:5173";
        return loginBase + "/login?error=" + code;
    }
}

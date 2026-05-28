package com.example.demo.Controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;


@RestController
@RequestMapping("/api/auth/oauth2")
public class GoogleOAuthController {

    @GetMapping("/google/start")
    public void startGoogle(
            @RequestParam(required = false, defaultValue = "STUDENT")
            String role,
            HttpSession session,
            HttpServletRequest request,
            HttpServletResponse response) throws IOException {
        if (!"PROFESSOR".equals(role) && !"STUDENT".equals(role)) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, 
                "role must be PROFESSOR or STUDENT");
            return;
        }
        session.setAttribute("OAUTH2_SIGNUP_ROLE", role);
        String ctx = request.getContextPath();
        response.sendRedirect(ctx + "/oauth2/authorization/google");
    }
}

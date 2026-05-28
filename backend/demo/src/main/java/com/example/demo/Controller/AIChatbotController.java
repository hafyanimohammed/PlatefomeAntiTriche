package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
public class AIChatbotController {

    @Autowired
    private RestTemplate restTemplate;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @PostMapping("/generate-choices")
    public ResponseEntity<Map<String, Object>> generateChoices(@RequestBody Map<String, String> request) {
        String promptText = request.get("prompt");
        String systemInstruction = "Générez exactement 4 options de réponse pour la question QCM fournie. " +
                "Format : une option par ligne, préfixée par A), B), C), D). " +
                "Indiquez la bonne réponse sur la dernière ligne (ex: Correct: B). " +
                "Ne donnez aucune autre explication.";

        try {
            String aiResponse = callGemini(promptText, systemInstruction);
            Map<String, Object> response = new HashMap<>();
            
            if (aiResponse == null) {
                response.put("error", "L'IA n'a pas renvoyé de réponse.");
                return ResponseEntity.status(500).body(response);
            }

            // Parsing logic
            List<Map<String, Object>> options = new ArrayList<>();
            String correctLetter = "";
            
            String[] lines = aiResponse.split("\n");
            for (String line : lines) {
                line = line.trim();
                if (line.toUpperCase().startsWith("CORRECT:")) {
                    correctLetter = line.substring(line.indexOf(":") + 1).trim().toUpperCase();
                } else if (line.matches("^[A-D]\\).*")) {
                    String letter = line.substring(0, 1).toUpperCase();
                    String text = line.substring(line.indexOf(")") + 1).trim();
                    options.add(new HashMap<>() {{
                        put("text", text);
                        put("letter", letter);
                    }});
                }
            }

            // Finalizing options with correctness
            final String finalCorrectLetter = correctLetter;
            List<Map<String, Object>> finalOptions = options.stream().map(opt -> {
                Map<String, Object> newOpt = new HashMap<>(opt);
                newOpt.put("isCorrect", opt.get("letter").equals(finalCorrectLetter));
                return newOpt;
            }).collect(Collectors.toList());

            // Fallback if parsing fails
            if (finalOptions.size() < 4) {
                response.put("generatedText", aiResponse);
                response.put("options", Arrays.asList(
                    createOption("Option A (Erreur parsing IA)", false),
                    createOption("Option B (Erreur parsing IA)", true),
                    createOption("Option C (Erreur parsing IA)", false),
                    createOption("Option D (Erreur parsing IA)", false)
                ));
            } else {
                response.put("generatedText", aiResponse);
                response.put("options", finalOptions);
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error in generateChoices: " + e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "L'IA est temporairement indisponible.");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @PostMapping("/validate-question")
    public ResponseEntity<Map<String, Object>> validateQuestion(@RequestBody Map<String, Object> request) {
        try {
            String prompt = "Validez cette question de QCM et ses options : " + request.toString();
            String systemInstruction = "Vous êtes un expert en pédagogie. Donnez un feedback court (max 2 phrases) sur la clarté et la pertinence de la question.";
            
            String aiResponse = callGemini(prompt, systemInstruction);
            
            boolean isValid = aiResponse != null && !aiResponse.toLowerCase().contains("invalide") && !aiResponse.toLowerCase().contains("mauvais");
            
            Map<String, Object> response = new HashMap<>();
            response.put("isValid", isValid);
            response.put("feedback", aiResponse != null ? aiResponse : "Impossible de valider pour le moment.");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("isValid", false);
            errorResponse.put("feedback", "Erreur lors de la validation IA.");
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody(required = false) Map<String, Object> request) {
        Map<String, String> response = new HashMap<>();
        String userMessage = "Hello";
        
        try {
            if (request != null && request.get("message") != null) {
                userMessage = String.valueOf(request.get("message"));
            }
            
            System.out.println("DEBUG: Tentative Chat avec message: " + userMessage);

            // Tentative Gemini
            String aiResponse = null;
            try {
                aiResponse = callGemini(userMessage, "Vous êtes un assistant IA.");
            } catch (Exception e) {
                System.err.println("DEBUG: Échec Gemini: " + e.getMessage());
            }

            // Fallback si Gemini échoue
            if (aiResponse == null || aiResponse.isBlank()) {
                System.out.println("DEBUG: Utilisation du fallback Pollinations...");
                aiResponse = callPollinations(userMessage);
            }

            response.put("response", aiResponse);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("DEBUG: Erreur critique dans chat(): " + e.getMessage());
            e.printStackTrace();
            response.put("response", "Désolé, le service est temporairement indisponible.");
            return ResponseEntity.ok(response);
        }
    }

    private String callGemini(String prompt, String systemInstruction) {
        if (geminiApiKey == null || geminiApiKey.startsWith("AIza") == false) {
            return null;
        }
        
        try {
            String url = geminiApiUrl + "?key=" + geminiApiKey;
            
            Map<String, Object> part = new HashMap<>();
            part.put("text", prompt);

            Map<String, Object> content = new HashMap<>();
            content.put("parts", Collections.singletonList(part));

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", Collections.singletonList(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(url, entity, Map.class);

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> cand = candidates.get(0);
                    Map<String, Object> cnt = (Map<String, Object>) cand.get("content");
                    List<Map<String, Object>> pts = (List<Map<String, Object>>) cnt.get("parts");
                    return (String) pts.get(0).get("text");
                }
            }
        } catch (Exception e) {
            System.err.println("Gemini Error: " + e.getMessage());
        }
        return null;
    }

    private String callPollinations(String prompt) {
        try {
            // Utilisation d'une URL simple pour Pollinations
            String url = "https://text.pollinations.ai/" + java.net.URLEncoder.encode(prompt, "UTF-8");
            return restTemplate.getForObject(url, String.class);
        } catch (Exception e) {
            System.err.println("Pollinations Error: " + e.getMessage());
            return "L'IA est indisponible pour le moment. Veuillez vérifier votre connexion.";
        }
    }

    private HttpEntity<Map<String, Object>> requestEntity(Map<String, Object> body, HttpHeaders headers) {
        return new HttpEntity<>(body, headers);
    }

    private Map<String, Object> createOption(String text, boolean isCorrect) {
        Map<String, Object> option = new HashMap<>();
        option.put("text", text);
        option.put("isCorrect", isCorrect);
        return option;
    }
}


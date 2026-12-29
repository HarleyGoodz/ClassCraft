package com.capstone.classcraft.controller;

import com.capstone.classcraft.entity.LearningAttemptEntity;
import com.capstone.classcraft.service.LearningAttemptService;
import com.capstone.classcraft.service.LearningAttemptService.RecordLearningAttemptRequest;
import com.capstone.classcraft.service.SupabaseAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/learning-attempts")
public class LearningAttemptController {

    private final LearningAttemptService learningAttemptService;
    private final SupabaseAuthService supabaseAuthService;

    public LearningAttemptController(
        LearningAttemptService learningAttemptService,
        SupabaseAuthService supabaseAuthService
    ) {
        this.learningAttemptService = learningAttemptService;
        this.supabaseAuthService = supabaseAuthService;
    }

    @GetMapping
    public List<LearningAttemptEntity> getAttempts(
        @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        UUID authUserId = supabaseAuthService.requireUserId(authorization);
        return learningAttemptService.getAttempts(authUserId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LearningAttemptEntity recordAttempt(
        @RequestHeader(value = "Authorization", required = false) String authorization,
        @RequestBody RecordLearningAttemptRequest request
    ) {
        UUID authUserId = supabaseAuthService.requireUserId(authorization);
        return learningAttemptService.recordAttempt(authUserId, request);
    }

    // Testing only: DELETE /api/learning-attempts?activityKey=a&activityKey=b removes the signed-in
    // user's own tries in those activities (when classcraft.testing.attempt-reset-enabled is true).
    @DeleteMapping
    public Map<String, Long> resetAttempts(
        @RequestHeader(value = "Authorization", required = false) String authorization,
        @RequestParam("activityKey") List<String> activityKeys
    ) {
        UUID authUserId = supabaseAuthService.requireUserId(authorization);
        return Map.of("deleted", learningAttemptService.resetAttempts(authUserId, activityKeys));
    }
}

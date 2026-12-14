package com.capstone.classcraft.controller;

import com.capstone.classcraft.service.AccountLookupService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * POST /api/account-check { "email": "..." } → { "exists": true | false }
 * Used by the Forgot password page to say "no account found" before sending a reset link.
 */
@RestController
@RequestMapping("/api/account-check")
public class AccountCheckController {

    private final AccountLookupService accountLookupService;

    public AccountCheckController(AccountLookupService accountLookupService) {
        this.accountLookupService = accountLookupService;
    }

    @PostMapping
    public Map<String, Object> checkAccount(@RequestBody Map<String, String> request) {
        return Map.of("exists", accountLookupService.emailHasAccount(request.get("email")));
    }
}

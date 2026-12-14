package com.capstone.classcraft.classcraft;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.capstone.classcraft.controller.AccountCheckController;
import com.capstone.classcraft.repository.UserRepository;
import com.capstone.classcraft.service.AccountLookupService;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;

class AccountLookupServiceTests {

    @Test
    void findsAccountInAuthUsers() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        UserRepository users = mock(UserRepository.class);
        when(jdbc.queryForObject(anyString(), eq(Boolean.class), eq("student@cit.edu"))).thenReturn(true);

        assertTrue(new AccountLookupService(jdbc, users).emailHasAccount("  student@cit.edu "));
        verifyNoInteractions(users);
    }

    @Test
    void reportsMissingAccount() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(anyString(), eq(Boolean.class), eq("nobody@cit.edu"))).thenReturn(false);

        assertFalse(new AccountLookupService(jdbc, mock(UserRepository.class)).emailHasAccount("nobody@cit.edu"));
    }

    @Test
    void fallsBackToUsersTableWhenAuthUsersCannotBeRead() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        UserRepository users = mock(UserRepository.class);
        when(jdbc.queryForObject(anyString(), eq(Boolean.class), eq("student@cit.edu")))
            .thenThrow(new DataAccessResourceFailureException("permission denied for schema auth"));
        when(users.existsByEmailIgnoreCase("student@cit.edu")).thenReturn(true);

        assertTrue(new AccountLookupService(jdbc, users).emailHasAccount("student@cit.edu"));
    }

    @Test
    void blankEmailHasNoAccount() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        assertFalse(new AccountLookupService(jdbc, mock(UserRepository.class)).emailHasAccount("  "));
        verifyNoInteractions(jdbc);
    }

    @Test
    void controllerReturnsExistsFlag() {
        AccountLookupService service = mock(AccountLookupService.class);
        when(service.emailHasAccount("student@cit.edu")).thenReturn(true);

        Map<String, Object> result = new AccountCheckController(service)
            .checkAccount(Map.of("email", "student@cit.edu"));

        assertEquals(Map.of("exists", true), result);
    }
}

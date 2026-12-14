package com.capstone.classcraft.service;

import com.capstone.classcraft.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * Answers "does an account use this email?" for the Forgot password page.
 *
 * Supabase keeps every login account in auth.users, in the same database ClassCraft uses,
 * including accounts that haven't picked a username yet (those have no row in our users
 * table). If this database login isn't allowed to read auth.users, it falls back to the
 * users table.
 */
@Service
public class AccountLookupService {

    private static final Logger log = LoggerFactory.getLogger(AccountLookupService.class);
    private static final String AUTH_USERS_QUERY =
        "select exists(select 1 from auth.users where lower(email) = lower(?) and deleted_at is null)";

    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;

    public AccountLookupService(JdbcTemplate jdbcTemplate, UserRepository userRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.userRepository = userRepository;
    }

    public boolean emailHasAccount(String email) {
        if (email == null || email.isBlank()) return false;
        String trimmed = email.trim();

        try {
            Boolean exists = jdbcTemplate.queryForObject(AUTH_USERS_QUERY, Boolean.class, trimmed);
            return Boolean.TRUE.equals(exists);
        } catch (DataAccessException error) {
            log.warn("Could not read auth.users, checking the users table instead: {}", error.getMessage());
            return userRepository.existsByEmailIgnoreCase(trimmed);
        }
    }
}

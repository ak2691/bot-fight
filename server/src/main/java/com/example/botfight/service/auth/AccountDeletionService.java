package com.example.botfight.service.auth;

import com.example.botfight.DTO.auth.AccountDeletionRequestDTO;
import com.example.botfight.DTO.match.ActiveMatchStatusDTO;
import com.example.botfight.domain.auth.AppUser;
import com.example.botfight.domain.auth.UserRole;
import com.example.botfight.repository.UserRepository;
import com.example.botfight.service.cache.DatabaseLookupCache;
import com.example.botfight.service.match.MatchService;
import com.example.botfight.service.matchmaking.MatchmakingService;
import com.example.botfight.service.websocket.SingleUserWebSocketSessionRegistry;
import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Erases a player's personal data at their request.
 *
 * <p>The user row itself survives with a random name so that opponents keep their match history
 * and replay audit data. Nothing left on it identifies the player or can sign in.</p>
 */
@Service
public class AccountDeletionService {

    /** Reserved, undeliverable domain that marks an erased account. UserRepository's search excludes it. */
    static final String DELETED_EMAIL_DOMAIN = "@deleted.invalid";
    private static final String DELETED_USERNAME_PREFIX = "Deleted-";

    /** Rows owned by the user that hold personal data or only matter to a live account. */
    private static final List<String> OWNED_ROW_DELETES = List.of(
            "delete from UserAuthIdentity r where r.user.id = :id",
            "delete from EmailVerification r where r.user.id = :id",
            "delete from PasswordResetRequest r where r.user.id = :id",
            "delete from Profile r where r.user.id = :id",
            "delete from PlayerRating r where r.user.id = :id",
            "delete from PuzzleCompletion r where r.user.id = :id",
            "delete from PartyInvite r where r.inviter.id = :id or r.invitee.id = :id",
            "delete from UserBlock r where r.blocker.id = :id or r.blocked.id = :id");

    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MatchmakingService matchmakingService;
    private final MatchService matchService;
    private final DatabaseLookupCache databaseLookupCache;
    private final SingleUserWebSocketSessionRegistry webSocketSessions;
    private final EntityManager entityManager;

    public AccountDeletionService(
            CurrentUserService currentUserService,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            MatchmakingService matchmakingService,
            MatchService matchService,
            DatabaseLookupCache databaseLookupCache,
            SingleUserWebSocketSessionRegistry webSocketSessions,
            EntityManager entityManager) {
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.matchmakingService = matchmakingService;
        this.matchService = matchService;
        this.databaseLookupCache = databaseLookupCache;
        this.webSocketSessions = webSocketSessions;
        this.entityManager = entityManager;
    }

    @Transactional
    public void deleteAccount(Authentication authentication, AccountDeletionRequestDTO request) {
        AppUser user = currentUserService.requireRegisteredUser(authentication);
        if (user.getRole() == UserRole.ADMIN) {
            throw new AuthException("admin accounts cannot be deleted here");
        }
        requireConfirmation(user, request);
        requireIdle(user.getId());

        UUID userId = user.getId();
        String previousEmail = user.getEmail();
        for (String delete : OWNED_ROW_DELETES) {
            entityManager.createQuery(delete).setParameter("id", userId).executeUpdate();
        }

        String deletedEmail = "deleted-" + UUID.randomUUID() + DELETED_EMAIL_DOMAIN;
        user.setEmail(deletedEmail);
        user.setNormalizedEmail(deletedEmail);
        user.setUsername(nextDeletedUsername());
        user.setPasswordHash(null);
        // Stays verified: startup cleanup removes unverified rows, which would cascade into opponents' matches.
        user.setEmailVerified(true);
        userRepository.saveAndFlush(user);

        AuthSessionRegistry.afterCommit(() -> {
            databaseLookupCache.invalidateAfterUsernameChange(userId, "account-deleted");
            databaseLookupCache.invalidateAfterMatchWrite(userId, "account-deleted");
            databaseLookupCache.invalidateAfterPuzzleCompletion(userId, "account-deleted");
            AuthSessionRegistry.revoke(userId, null);
            webSocketSessions.closeSessionsForPrincipal(previousEmail);
        });
    }

    private void requireConfirmation(AppUser user, AccountDeletionRequestDTO request) {
        if (user.getPasswordHash() != null && !user.getPasswordHash().isBlank()) {
            String password = request == null ? null : request.getPassword();
            PasswordPolicy.requireForLogin(password);
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                throw new AuthException("current password is incorrect");
            }
            return;
        }
        String username = UsernamePolicy.clean(request == null ? null : request.getUsername());
        if (username == null || !username.equalsIgnoreCase(user.getUsername())) {
            throw new AuthException("username does not match");
        }
    }

    private void requireIdle(UUID userId) {
        ActiveMatchStatusDTO status = matchService.activeMatchStatus(userId);
        if (matchmakingService.hasTransientActivity(userId)
                || matchService.isMatchStartReserved(userId)
                || (status != null && status.activeMatch())) {
            throw new AuthException("finish your match or leave the queue before deleting your account");
        }
    }

    private String nextDeletedUsername() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase(Locale.ROOT);
            String username = DELETED_USERNAME_PREFIX + suffix;
            if (!userRepository.existsByUsernameIgnoreCase(username)) return username;
        }
        throw new AuthException("your account could not be deleted; try again");
    }
}

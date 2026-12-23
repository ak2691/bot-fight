package com.example.botfight.service.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.botfight.DTO.auth.AccountDeletionRequestDTO;
import com.example.botfight.DTO.match.ActiveMatchStatusDTO;
import com.example.botfight.domain.auth.AppUser;
import com.example.botfight.domain.auth.UserAuthIdentity;
import com.example.botfight.domain.auth.UserRole;
import com.example.botfight.domain.block.UserBlock;
import com.example.botfight.domain.match.Match;
import com.example.botfight.domain.match.MatchMode;
import com.example.botfight.domain.match.MatchParticipant;
import com.example.botfight.domain.match.MatchStatus;
import com.example.botfight.domain.profile.Profile;
import com.example.botfight.domain.rating.PlayerRating;
import com.example.botfight.repository.MatchParticipantRepository;
import com.example.botfight.repository.UserRepository;
import com.example.botfight.security.AuthenticatedUserDetails;
import com.example.botfight.service.cache.DatabaseLookupCache;
import com.example.botfight.service.match.MatchService;
import com.example.botfight.service.matchmaking.MatchmakingService;
import com.example.botfight.service.websocket.SingleUserWebSocketSessionRegistry;
import jakarta.persistence.EntityManager;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

@DataJpaTest(properties = {"spring.flyway.enabled=false", "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false"})
class AccountDeletionServiceTest {

    @Autowired UserRepository users;
    @Autowired MatchParticipantRepository participants;
    @Autowired EntityManager entityManager;
    @Autowired JdbcTemplate jdbc;

    private final MatchService matchService = mock(MatchService.class);
    private final MatchmakingService matchmakingService = mock(MatchmakingService.class);
    private AccountDeletionService service;

    @BeforeEach
    void setUp() {
        // Production Flyway migrations supply these defaults; Hibernate's test schema does not.
        for (String table : new String[] {"users", "matches", "match_participants", "profiles",
                "player_ratings", "user_auth_identities", "user_blocks"}) {
            jdbc.execute("alter table " + table + " alter column created_at set default current_timestamp");
        }
        for (String table : new String[] {"users", "matches", "profiles", "player_ratings", "user_auth_identities"}) {
            jdbc.execute("alter table " + table + " alter column updated_at set default current_timestamp");
        }
        when(matchService.activeMatchStatus(any(UUID.class))).thenReturn(ActiveMatchStatusDTO.none());
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.matches(any(), any())).thenAnswer(call -> call.getArgument(0).equals(call.getArgument(1)));
        service = new AccountDeletionService(new CurrentUserService(users), users, encoder, matchmakingService,
                matchService, new DatabaseLookupCache(), mock(SingleUserWebSocketSessionRegistry.class), entityManager);
    }

    @Test
    void erasesPersonalDataButKeepsTheOpponentsMatch() {
        AppUser player = user("pilot", "secret-password");
        AppUser opponent = user("opponent", "other-password");
        Match match = new Match();
        match.setMode(MatchMode.ONES);
        match.setStatus(MatchStatus.COMPLETED);
        match.setRulesetVersion("test");
        entityManager.persist(match);
        participant(match, player, 1);
        participant(match, opponent, 2);
        Profile profile = new Profile();
        profile.setUser(player);
        profile.setAboutMe("my real name");
        entityManager.persist(profile);
        PlayerRating rating = new PlayerRating();
        rating.setUser(player);
        rating.setMode(MatchMode.ONES);
        entityManager.persist(rating);
        identity(player);
        UserBlock block = new UserBlock();
        block.setBlocker(opponent);
        block.setBlocked(player);
        entityManager.persist(block);
        entityManager.flush();

        service.deleteAccount(signedIn(player), confirmation("secret-password", null));
        entityManager.flush();
        entityManager.clear();

        AppUser erased = users.findById(player.getId()).orElseThrow();
        assertThat(erased.getUsername()).startsWith("Deleted-").hasSize(UsernamePolicy.MAX_LENGTH);
        assertThat(erased.getEmail()).endsWith("@deleted.invalid");
        assertThat(erased.getNormalizedEmail()).isEqualTo(erased.getEmail());
        assertThat(erased.getPasswordHash()).isNull();
        assertThat(erased.isEmailVerified()).isTrue();
        assertThat(users.findByNormalizedEmail("pilot@example.test")).isEmpty();
        for (String table : new String[] {"profiles", "player_ratings", "user_auth_identities", "user_blocks"}) {
            assertThat(jdbc.queryForObject("select count(*) from " + table, Integer.class)).as(table).isZero();
        }
        assertThat(participants.findByMatchId(match.getId())).hasSize(2);
        assertThat(users.findById(opponent.getId()).orElseThrow().getUsername()).isEqualTo("opponent");
        assertThat(users.searchVerifiedNonGuestByUsernameSubstring("deleted", PageRequest.of(0, 10))).isEmpty();
        assertThat(users.searchVerifiedNonGuestByUsernameSubstring("oppo", PageRequest.of(0, 10))).hasSize(1);
    }

    @Test
    void wrongPasswordLeavesTheAccountAlone() {
        AppUser player = user("pilot", "secret-password");
        assertRefused(player, confirmation("wrong-password", "pilot"), "current password is incorrect");
    }

    @Test
    void googleOnlyAccountsConfirmWithTheirUsername() {
        AppUser player = user("pilot", null);
        identity(player);
        assertRefused(player, confirmation(null, "someone-else"), "username does not match");
        assertRefused(player, null, "username does not match");

        service.deleteAccount(signedIn(player), confirmation(null, "Pilot"));

        assertThat(users.findById(player.getId()).orElseThrow().getUsername()).startsWith("Deleted-");
    }

    @Test
    void refusesAdminsAndPlayersInAMatchOrQueue() {
        AppUser admin = user("boss", "secret-password");
        admin.setRole(UserRole.ADMIN);
        assertRefused(admin, confirmation("secret-password", null), "admin accounts cannot be deleted here");

        AppUser queued = user("queued", "secret-password");
        when(matchmakingService.hasTransientActivity(queued.getId())).thenReturn(true);
        assertRefused(queued, confirmation("secret-password", null), "finish your match");

        AppUser fighting = user("fighting", "secret-password");
        when(matchService.activeMatchStatus(fighting.getId()))
                .thenReturn(new ActiveMatchStatusDTO(true, false, UUID.randomUUID(), null));
        assertRefused(fighting, confirmation("secret-password", null), "finish your match");
    }

    private void assertRefused(AppUser user, AccountDeletionRequestDTO request, String message) {
        String username = user.getUsername();
        assertThatThrownBy(() -> service.deleteAccount(signedIn(user), request))
                .isInstanceOf(AuthException.class)
                .hasMessageContaining(message);
        assertThat(users.findById(user.getId()).orElseThrow().getUsername()).isEqualTo(username);
    }

    private AppUser user(String username, String password) {
        AppUser user = new AppUser();
        user.setUsername(username);
        user.setEmail(username + "@example.test");
        user.setNormalizedEmail(username + "@example.test");
        user.setPasswordHash(password);
        user.setEmailVerified(true);
        users.saveAndFlush(user);
        entityManager.refresh(user);
        return user;
    }

    private void identity(AppUser user) {
        UserAuthIdentity identity = new UserAuthIdentity();
        identity.setUser(user);
        identity.setProvider("google");
        identity.setProviderSubject("subject-" + user.getId());
        identity.setProviderEmail(user.getEmail());
        entityManager.persist(identity);
        entityManager.flush();
    }

    private void participant(Match match, AppUser user, int slot) {
        MatchParticipant participant = new MatchParticipant();
        participant.setMatch(match);
        participant.setUser(user);
        participant.setSlot((short) slot);
        participant.setTeamNumber((short) slot);
        entityManager.persist(participant);
    }

    private static Authentication signedIn(AppUser user) {
        AuthenticatedUserDetails principal = new AuthenticatedUserDetails(user);
        return new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
    }

    private static AccountDeletionRequestDTO confirmation(String password, String username) {
        AccountDeletionRequestDTO request = new AccountDeletionRequestDTO();
        request.setPassword(password);
        request.setUsername(username);
        return request;
    }
}

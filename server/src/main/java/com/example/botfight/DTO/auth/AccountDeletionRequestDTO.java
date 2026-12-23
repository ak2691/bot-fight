package com.example.botfight.DTO.auth;

/** Confirmation for deleting an account: a password, or the username when the account has no password. */
public class AccountDeletionRequestDTO {

    private String password;
    private String username;

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }
}

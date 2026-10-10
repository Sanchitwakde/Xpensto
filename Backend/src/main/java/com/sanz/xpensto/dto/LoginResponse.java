package com.sanz.xpensto.dto;

import com.sanz.xpensto.model.UserModel;

public record LoginResponse(String token, UserSummary user) {
    public static LoginResponse of(String token, UserModel user) {
        return new LoginResponse(token, new UserSummary(user.getId(), user.getName(), user.getEmail(), user.getRole()));
    }

    public record UserSummary(Long id, String name, String email, String role) {
    }
}

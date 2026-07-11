package application.backend.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record RegisterRequest(
    @NotBlank String agencyName,
    @NotBlank String fullName
) {}

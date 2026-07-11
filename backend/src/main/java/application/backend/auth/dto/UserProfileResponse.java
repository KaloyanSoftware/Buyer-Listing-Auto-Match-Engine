package application.backend.auth.dto;

import application.backend.entity.UserRole;
import java.util.UUID;

public record UserProfileResponse(
    UUID id,
    String externalUid,
    String email,
    String fullName,
    UserRole role,
    UUID agencyId,
    String agencyName
) {}

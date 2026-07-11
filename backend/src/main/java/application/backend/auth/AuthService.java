package application.backend.auth;

import application.backend.auth.dto.RegisterRequest;
import application.backend.auth.dto.UserProfileResponse;
import application.backend.entity.Agency;
import application.backend.entity.User;
import application.backend.entity.UserRole;
import application.backend.exception.ApiException;
import application.backend.repository.AgencyRepository;
import application.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AgencyRepository agencyRepository;

    @Autowired
    public AuthService(UserRepository userRepository, AgencyRepository agencyRepository) {
        this.userRepository = userRepository;
        this.agencyRepository = agencyRepository;
    }

    @Transactional
    public UserProfileResponse registerAgency(String externalUid, String email, RegisterRequest request) {
        if (userRepository.findByExternalUid(externalUid).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "User already registered");
        }

        Agency agency = new Agency();
        agency.setName(request.agencyName());
        agency = agencyRepository.save(agency);

        User user = new User();
        user.setAgency(agency);
        user.setExternalUid(externalUid);
        user.setEmail(email);
        user.setFullName(request.fullName());
        user.setRole(UserRole.ADMIN);
        user = userRepository.save(user);

        return toProfile(user, agency);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(String externalUid) {
        User user = userRepository.findByExternalUid(externalUid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile not found"));
        Agency agency = user.getAgency();
        // Force load agency within transaction
        agency.getName();
        return toProfile(user, agency);
    }

    private UserProfileResponse toProfile(User user, Agency agency) {
        return new UserProfileResponse(
                user.getId(),
                user.getExternalUid(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                agency.getId(),
                agency.getName()
        );
    }
}

package application.backend.buyer;

import application.backend.buyer.dto.BuyerListItem;
import application.backend.buyer.dto.BuyerResponse;
import application.backend.buyer.dto.CreateBuyerRequest;
import application.backend.entity.Agency;
import application.backend.entity.Buyer;
import application.backend.entity.BuyerLocation;
import application.backend.entity.BuyerStatus;
import application.backend.entity.User;
import application.backend.exception.ApiException;
import application.backend.repository.BuyerListingMatchRepository;
import application.backend.repository.BuyerRepository;
import application.backend.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class BuyerService {

    private final BuyerRepository buyerRepository;
    private final BuyerListingMatchRepository matchRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    @Autowired
    public BuyerService(BuyerRepository buyerRepository,
                        BuyerListingMatchRepository matchRepository,
                        UserRepository userRepository,
                        EntityManager entityManager) {
        this.buyerRepository = buyerRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
    }

    @Transactional
    public BuyerResponse createBuyer(CreateBuyerRequest request, String externalUid) {
        User user = userRepository.findByExternalUid(externalUid)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "User profile not found"));

        Agency agencyRef = entityManager.getReference(Agency.class, user.getAgency().getId());

        Buyer buyer = new Buyer();
        buyer.setAgency(agencyRef);
        buyer.setFullName(request.fullName());
        buyer.setEmail(request.email());
        buyer.setPhone(request.phone());
        buyer.setBudgetMin(request.budgetMin());
        buyer.setBudgetMax(request.budgetMax());
        buyer.setPropertyType(request.propertyType());
        buyer.setMinSqm(request.minSqm());
        buyer.setMinBedrooms(request.minBedrooms());
        buyer.setRequiresElevator(request.requiresElevator());
        buyer.setRequiresParking(request.requiresParking());
        buyer.setRequiresGarden(request.requiresGarden());
        buyer.setAvoidGroundFloor(request.avoidGroundFloor());
        buyer.setAvoidTopFloor(request.avoidTopFloor());
        buyer.setTimeline(request.timeline());
        buyer.setNotes(request.notes());
        buyer.setStatus(BuyerStatus.ACTIVE);

        for (String locationName : request.preferredLocations()) {
            BuyerLocation loc = new BuyerLocation();
            loc.setBuyer(buyer);
            loc.setLocationName(locationName);
            buyer.getPreferredLocations().add(loc);
        }

        Buyer saved = buyerRepository.save(buyer);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BuyerListItem> listBuyers(Optional<BuyerStatus> status, String externalUid) {
        User user = userRepository.findByExternalUid(externalUid)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "User profile not found"));

        UUID agencyId = user.getAgency().getId();

        List<Buyer> buyers = status
                .map(s -> buyerRepository.findByAgencyIdAndStatus(agencyId, s))
                .orElseGet(() -> buyerRepository.findByAgencyId(agencyId));

        return buyers.stream().map(this::toListItem).toList();
    }

    private BuyerListItem toListItem(Buyer b) {
        long count = matchRepository.countByBuyerId(b.getId());
        List<String> locations = b.getPreferredLocations().stream()
                .map(BuyerLocation::getLocationName)
                .toList();
        return new BuyerListItem(
                b.getId(), b.getFullName(), b.getEmail(), b.getPhone(),
                b.getStatus(), b.getBudgetMin(), b.getBudgetMax(), b.getPropertyType(),
                locations, b.getLastContactedAt(), count
        );
    }

    private BuyerResponse toResponse(Buyer b) {
        long count = matchRepository.countByBuyerId(b.getId());
        List<String> locations = b.getPreferredLocations().stream()
                .map(BuyerLocation::getLocationName)
                .toList();
        return new BuyerResponse(
                b.getId(), b.getFullName(), b.getEmail(), b.getPhone(),
                b.getStatus(), b.getBudgetMin(), b.getBudgetMax(), b.getPropertyType(),
                b.getMinSqm(), b.getMinBedrooms(),
                b.isRequiresElevator(), b.isRequiresParking(), b.isRequiresGarden(),
                b.isAvoidGroundFloor(), b.isAvoidTopFloor(),
                b.getTimeline(), b.getNotes(), locations,
                b.getLastContactedAt(), b.getCreatedAt(), count
        );
    }
}

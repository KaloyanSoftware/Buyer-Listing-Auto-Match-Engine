package application.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "buyers")
public class Buyer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agency_id", nullable = false)
    private Agency agency;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_agent_id")
    private User assignedAgent;

    @Column(name = "full_name", nullable = false, length = 200)
    private String fullName;

    @Column(length = 320)
    private String email;

    @Column(length = 30)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BuyerStatus status;

    @Column(name = "budget_min", precision = 12, scale = 2)
    private BigDecimal budgetMin;

    @Column(name = "budget_max", nullable = false, precision = 12, scale = 2)
    private BigDecimal budgetMax;

    @Enumerated(EnumType.STRING)
    @Column(name = "property_type", nullable = false, length = 20)
    private PropertyType propertyType;

    @Column(name = "min_sqm")
    private Integer minSqm;

    @Column(name = "min_bedrooms")
    private Integer minBedrooms;

    @Column(name = "requires_elevator", nullable = false)
    private boolean requiresElevator;

    @Column(name = "requires_parking", nullable = false)
    private boolean requiresParking;

    @Column(name = "requires_garden", nullable = false)
    private boolean requiresGarden;

    @Column(name = "avoid_ground_floor", nullable = false)
    private boolean avoidGroundFloor;

    @Column(name = "avoid_top_floor", nullable = false)
    private boolean avoidTopFloor;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private BuyerTimeline timeline;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "last_contacted_at")
    private OffsetDateTime lastContactedAt;

    @OneToMany(mappedBy = "buyer", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<BuyerLocation> preferredLocations = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Agency getAgency() { return agency; }
    public void setAgency(Agency agency) { this.agency = agency; }

    public User getAssignedAgent() { return assignedAgent; }
    public void setAssignedAgent(User assignedAgent) { this.assignedAgent = assignedAgent; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public BuyerStatus getStatus() { return status; }
    public void setStatus(BuyerStatus status) { this.status = status; }

    public BigDecimal getBudgetMin() { return budgetMin; }
    public void setBudgetMin(BigDecimal budgetMin) { this.budgetMin = budgetMin; }

    public BigDecimal getBudgetMax() { return budgetMax; }
    public void setBudgetMax(BigDecimal budgetMax) { this.budgetMax = budgetMax; }

    public PropertyType getPropertyType() { return propertyType; }
    public void setPropertyType(PropertyType propertyType) { this.propertyType = propertyType; }

    public Integer getMinSqm() { return minSqm; }
    public void setMinSqm(Integer minSqm) { this.minSqm = minSqm; }

    public Integer getMinBedrooms() { return minBedrooms; }
    public void setMinBedrooms(Integer minBedrooms) { this.minBedrooms = minBedrooms; }

    public boolean isRequiresElevator() { return requiresElevator; }
    public void setRequiresElevator(boolean requiresElevator) { this.requiresElevator = requiresElevator; }

    public boolean isRequiresParking() { return requiresParking; }
    public void setRequiresParking(boolean requiresParking) { this.requiresParking = requiresParking; }

    public boolean isRequiresGarden() { return requiresGarden; }
    public void setRequiresGarden(boolean requiresGarden) { this.requiresGarden = requiresGarden; }

    public boolean isAvoidGroundFloor() { return avoidGroundFloor; }
    public void setAvoidGroundFloor(boolean avoidGroundFloor) { this.avoidGroundFloor = avoidGroundFloor; }

    public boolean isAvoidTopFloor() { return avoidTopFloor; }
    public void setAvoidTopFloor(boolean avoidTopFloor) { this.avoidTopFloor = avoidTopFloor; }

    public BuyerTimeline getTimeline() { return timeline; }
    public void setTimeline(BuyerTimeline timeline) { this.timeline = timeline; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public OffsetDateTime getCreatedAt() { return createdAt; }

    public OffsetDateTime getLastContactedAt() { return lastContactedAt; }
    public void setLastContactedAt(OffsetDateTime lastContactedAt) { this.lastContactedAt = lastContactedAt; }

    public List<BuyerLocation> getPreferredLocations() { return preferredLocations; }
    public void setPreferredLocations(List<BuyerLocation> preferredLocations) { this.preferredLocations = preferredLocations; }
}

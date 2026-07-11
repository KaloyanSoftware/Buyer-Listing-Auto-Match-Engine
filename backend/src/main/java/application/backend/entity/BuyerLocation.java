package application.backend.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "buyer_locations")
public class BuyerLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private Buyer buyer;

    @Column(name = "location_name", nullable = false, length = 200)
    private String locationName;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Buyer getBuyer() { return buyer; }
    public void setBuyer(Buyer buyer) { this.buyer = buyer; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }
}

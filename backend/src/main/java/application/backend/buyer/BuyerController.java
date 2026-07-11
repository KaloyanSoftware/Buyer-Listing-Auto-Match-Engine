package application.backend.buyer;

import application.backend.buyer.dto.BuyerListItem;
import application.backend.buyer.dto.BuyerResponse;
import application.backend.buyer.dto.CreateBuyerRequest;
import application.backend.entity.BuyerStatus;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/buyers")
public class BuyerController {

    private final BuyerService buyerService;

    @Autowired
    public BuyerController(BuyerService buyerService) {
        this.buyerService = buyerService;
    }

    @PostMapping
    public ResponseEntity<BuyerResponse> createBuyer(
            @Valid @RequestBody CreateBuyerRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(buyerService.createBuyer(request, jwt.getSubject()));
    }

    @GetMapping
    public ResponseEntity<List<BuyerListItem>> listBuyers(
            @RequestParam(required = false) BuyerStatus status,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(buyerService.listBuyers(Optional.ofNullable(status), jwt.getSubject()));
    }
}

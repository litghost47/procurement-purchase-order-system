package com.procurement.controller;

import com.procurement.dto.PurchaseOrderDto;
import com.procurement.dto.StatusRequest;
import com.procurement.entity.PurchaseOrderStatus;
import com.procurement.service.PurchaseOrderService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {

    private final PurchaseOrderService service;

    public PurchaseOrderController(PurchaseOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<PurchaseOrderDto.Response> findAll(@RequestParam(required = false) String search,
                                                   @RequestParam(required = false) PurchaseOrderStatus status,
                                                   @RequestParam(required = false) Long requisitionId) {
        return service.findAll(search, status, requisitionId);
    }

    @GetMapping("/{id}")
    public PurchaseOrderDto.Response findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<PurchaseOrderDto.Response> create(@Valid @RequestBody PurchaseOrderDto.Request request) {
        PurchaseOrderDto.Response created = service.create(request);
        return ResponseEntity.created(URI.create("/api/purchase-orders/" + created.purchaseOrderId())).body(created);
    }

    @PutMapping("/{id}")
    public PurchaseOrderDto.Response update(@PathVariable Long id, @Valid @RequestBody PurchaseOrderDto.Request request) {
        return service.update(id, request);
    }

    @PutMapping("/{id}/status")
    public PurchaseOrderDto.Response changeStatus(@PathVariable Long id,
                                       @Valid @RequestBody StatusRequest<PurchaseOrderStatus> request) {
        return service.changeStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

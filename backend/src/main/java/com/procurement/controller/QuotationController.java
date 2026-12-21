package com.procurement.controller;

import com.procurement.dto.QuotationDto;
import com.procurement.dto.StatusRequest;
import com.procurement.entity.QuotationStatus;
import com.procurement.service.QuotationService;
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
@RequestMapping("/api/quotations")
public class QuotationController {

    private final QuotationService service;

    public QuotationController(QuotationService service) {
        this.service = service;
    }

    @GetMapping
    public List<QuotationDto.Response> findAll(@RequestParam(required = false) String search,
                                               @RequestParam(required = false) QuotationStatus status,
                                               @RequestParam(required = false) Long requisitionId) {
        return service.findAll(search, status, requisitionId);
    }

    @GetMapping("/{id}")
    public QuotationDto.Response findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<QuotationDto.Response> create(@Valid @RequestBody QuotationDto.Request request) {
        QuotationDto.Response created = service.create(request);
        return ResponseEntity.created(URI.create("/api/quotations/" + created.quotationId())).body(created);
    }

    @PutMapping("/{id}")
    public QuotationDto.Response update(@PathVariable Long id, @Valid @RequestBody QuotationDto.Request request) {
        return service.update(id, request);
    }

    @PutMapping("/{id}/status")
    public QuotationDto.Response changeStatus(@PathVariable Long id,
                                       @Valid @RequestBody StatusRequest<QuotationStatus> request) {
        return service.changeStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

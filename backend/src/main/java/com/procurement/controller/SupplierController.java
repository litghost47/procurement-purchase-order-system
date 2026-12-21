package com.procurement.controller;

import com.procurement.dto.SupplierDto;
import com.procurement.entity.SupplierStatus;
import com.procurement.service.SupplierService;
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
@RequestMapping("/api/suppliers")
public class SupplierController {

    private final SupplierService service;

    public SupplierController(SupplierService service) {
        this.service = service;
    }

    @GetMapping
    public List<SupplierDto.Response> findAll(@RequestParam(required = false) String search,
                                              @RequestParam(required = false) SupplierStatus status) {
        return service.findAll(search, status);
    }

    @GetMapping("/{id}")
    public SupplierDto.Response findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<SupplierDto.Response> create(@Valid @RequestBody SupplierDto.Request request) {
        SupplierDto.Response created = service.create(request);
        return ResponseEntity.created(URI.create("/api/suppliers/" + created.supplierId())).body(created);
    }

    @PutMapping("/{id}")
    public SupplierDto.Response update(@PathVariable Long id, @Valid @RequestBody SupplierDto.Request request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

package com.procurement.controller;

import com.procurement.dto.RequisitionDto;
import com.procurement.dto.StatusRequest;
import com.procurement.entity.RequisitionStatus;
import com.procurement.service.RequisitionService;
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
@RequestMapping("/api/requisitions")
public class RequisitionController {

    private final RequisitionService service;

    public RequisitionController(RequisitionService service) {
        this.service = service;
    }

    @GetMapping
    public List<RequisitionDto.Response> findAll(@RequestParam(required = false) String search,
                                                 @RequestParam(required = false) RequisitionStatus status) {
        return service.findAll(search, status);
    }

    @GetMapping("/{id}")
    public RequisitionDto.Response findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<RequisitionDto.Response> create(@Valid @RequestBody RequisitionDto.Request request) {
        RequisitionDto.Response created = service.create(request);
        return ResponseEntity.created(URI.create("/api/requisitions/" + created.requisitionId())).body(created);
    }

    @PutMapping("/{id}")
    public RequisitionDto.Response update(@PathVariable Long id, @Valid @RequestBody RequisitionDto.Request request) {
        return service.update(id, request);
    }

    @PutMapping("/{id}/status")
    public RequisitionDto.Response changeStatus(@PathVariable Long id,
                                       @Valid @RequestBody StatusRequest<RequisitionStatus> request) {
        return service.changeStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

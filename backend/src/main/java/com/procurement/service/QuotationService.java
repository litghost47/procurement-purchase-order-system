package com.procurement.service;

import com.procurement.dto.QuotationDto;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.QuotationStatus;
import com.procurement.entity.RequisitionStatus;
import com.procurement.entity.Supplier;
import com.procurement.entity.SupplierStatus;
import com.procurement.exception.BusinessRuleException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import com.procurement.repository.SupplierRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class QuotationService {

    private final QuotationRepository quotations;
    private final SupplierRepository suppliers;
    private final PurchaseRequisitionRepository requisitions;

    public QuotationService(QuotationRepository quotations, SupplierRepository suppliers,
                            PurchaseRequisitionRepository requisitions) {
        this.quotations = quotations;
        this.suppliers = suppliers;
        this.requisitions = requisitions;
    }

    @Transactional(readOnly = true)
    public List<QuotationDto.Response> findAll(String search, QuotationStatus status, Long requisitionId) {
        return quotations.search(ServiceSupport.likePattern(search), status, requisitionId).stream()
                .map(QuotationDto.Response::from).toList();
    }

    @Transactional(readOnly = true)
    public QuotationDto.Response findById(Long id) {
        return QuotationDto.Response.from(getEntity(id));
    }

    public QuotationDto.Response create(QuotationDto.Request request) {
        if (quotations.existsByQuotationNumberIgnoreCase(request.quotationNumber().trim())) {
            throw duplicateNumber(request);
        }
        Quotation quotation = new Quotation();
        apply(quotation, request);
        return QuotationDto.Response.from(quotations.save(quotation));
    }

    public QuotationDto.Response update(Long id, QuotationDto.Request request) {
        Quotation quotation = getEntity(id);
        requireReceived(quotation, "edited");
        if (quotations.existsByQuotationNumberIgnoreCaseAndQuotationIdNot(request.quotationNumber().trim(), id)) {
            throw duplicateNumber(request);
        }
        apply(quotation, request);
        return QuotationDto.Response.from(quotations.save(quotation));
    }

    /** Accepting one quotation rejects the others still waiting for review on the same requisition. */
    public QuotationDto.Response changeStatus(Long id, QuotationStatus next) {
        Quotation quotation = getEntity(id);
        if (!quotation.getStatus().nextStatuses().contains(next)) {
            throw new BusinessRuleException("status",
                    "A quotation cannot move from " + quotation.getStatus() + " to " + next);
        }
        if (next == QuotationStatus.ACCEPTED) {
            Long requisitionId = quotation.getRequisition().getRequisitionId();
            if (quotation.getValidityDate().isBefore(LocalDate.now())) {
                throw new BusinessRuleException("status",
                        "This quotation expired on " + quotation.getValidityDate() + " and cannot be accepted");
            }
            if (!quotations.findByRequisitionRequisitionIdAndStatus(requisitionId, QuotationStatus.ACCEPTED)
                    .isEmpty()) {
                throw new BusinessRuleException("status",
                        "Another quotation is already accepted for this requisition");
            }
            for (Quotation other : quotations.findByRequisitionRequisitionIdAndStatus(requisitionId,
                    QuotationStatus.RECEIVED)) {
                if (!other.getQuotationId().equals(id)) {
                    other.setStatus(QuotationStatus.REJECTED);
                    quotations.save(other);
                }
            }
        }
        quotation.setStatus(next);
        return QuotationDto.Response.from(quotations.save(quotation));
    }

    public void delete(Long id) {
        Quotation quotation = getEntity(id);
        requireReceived(quotation, "deleted");
        quotations.delete(quotation);
    }

    private Quotation getEntity(Long id) {
        return quotations.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quotation", id));
    }

    private static void requireReceived(Quotation quotation, String action) {
        if (quotation.getStatus() != QuotationStatus.RECEIVED) {
            throw new BusinessRuleException("Only a quotation waiting for review can be " + action + ". "
                    + quotation.getQuotationNumber() + " is " + quotation.getStatus());
        }
    }

    private static BusinessRuleException duplicateNumber(QuotationDto.Request request) {
        return new BusinessRuleException("quotationNumber",
                "Quotation number " + request.quotationNumber().trim() + " is already in use");
    }

    private void apply(Quotation quotation, QuotationDto.Request request) {
        ServiceSupport.requireNotBefore(request.validityDate(), request.quotationDate(), "validityDate",
                "Validity date cannot be before the quotation date");
        Supplier supplier = suppliers.findById(request.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", request.supplierId()));
        if (supplier.getStatus() != SupplierStatus.ACTIVE) {
            throw new BusinessRuleException("supplierId", supplier.getCompanyName() + " is inactive");
        }
        PurchaseRequisition requisition = requisitions.findById(request.requisitionId())
                .orElseThrow(() -> new ResourceNotFoundException("Purchase requisition", request.requisitionId()));
        if (requisition.getStatus() != RequisitionStatus.APPROVED) {
            throw new BusinessRuleException("requisitionId",
                    "Quotations can be recorded only for an approved requisition. "
                            + requisition.getRequestNumber() + " is " + requisition.getStatus());
        }
        quotation.setQuotationNumber(request.quotationNumber().trim().toUpperCase());
        quotation.setSupplier(supplier);
        quotation.setRequisition(requisition);
        quotation.setQuotationDate(request.quotationDate());
        quotation.setValidityDate(request.validityDate());
        quotation.setQuotedAmount(request.quotedAmount());
        quotation.setDeliveryDays(request.deliveryDays());
    }
}

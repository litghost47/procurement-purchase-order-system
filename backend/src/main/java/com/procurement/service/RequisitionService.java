package com.procurement.service;

import com.procurement.dto.RequisitionDto;
import com.procurement.entity.Product;
import com.procurement.entity.PurchaseOrderStatus;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.RequisitionStatus;
import com.procurement.exception.BusinessRuleException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.ProductRepository;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RequisitionService {

    private final PurchaseRequisitionRepository requisitions;
    private final ProductRepository products;
    private final QuotationRepository quotations;
    private final PurchaseOrderRepository orders;

    public RequisitionService(PurchaseRequisitionRepository requisitions, ProductRepository products,
                              QuotationRepository quotations, PurchaseOrderRepository orders) {
        this.requisitions = requisitions;
        this.products = products;
        this.quotations = quotations;
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public List<RequisitionDto.Response> findAll(String search, RequisitionStatus status) {
        return requisitions.search(ServiceSupport.likePattern(search), status).stream()
                .map(RequisitionDto.Response::from).toList();
    }

    @Transactional(readOnly = true)
    public RequisitionDto.Response findById(Long id) {
        return RequisitionDto.Response.from(getEntity(id));
    }

    public RequisitionDto.Response create(RequisitionDto.Request request) {
        PurchaseRequisition requisition = new PurchaseRequisition();
        apply(requisition, request);
        long sequence = requisitions.findTopByOrderByRequisitionIdDesc()
                .map(PurchaseRequisition::getRequisitionId).orElse(0L) + 1;
        requisition.setRequestNumber(
                ServiceSupport.documentNumber("PR", request.requestDate().getYear(), sequence));
        return RequisitionDto.Response.from(requisitions.save(requisition));
    }

    public RequisitionDto.Response update(Long id, RequisitionDto.Request request) {
        PurchaseRequisition requisition = getEntity(id);
        if (requisition.getStatus() != RequisitionStatus.DRAFT) {
            throw new BusinessRuleException("Only a draft requisition can be edited. "
                    + requisition.getRequestNumber() + " is " + requisition.getStatus());
        }
        apply(requisition, request);
        return RequisitionDto.Response.from(requisitions.save(requisition));
    }

    public RequisitionDto.Response changeStatus(Long id, RequisitionStatus next) {
        PurchaseRequisition requisition = getEntity(id);
        if (!requisition.getStatus().nextStatuses().contains(next)) {
            throw new BusinessRuleException("status",
                    "A requisition cannot move from " + requisition.getStatus() + " to " + next);
        }
        if (next == RequisitionStatus.CLOSED && orders.findByRequisitionRequisitionId(id).stream()
                .anyMatch(o -> o.getStatus() == PurchaseOrderStatus.DRAFT
                        || PurchaseOrderStatus.OPEN.contains(o.getStatus()))) {
            throw new BusinessRuleException("status",
                    "Receive or cancel every purchase order for this requisition before closing it");
        }
        requisition.setStatus(next);
        return RequisitionDto.Response.from(requisitions.save(requisition));
    }

    public void delete(Long id) {
        PurchaseRequisition requisition = getEntity(id);
        if (requisition.getStatus() != RequisitionStatus.DRAFT) {
            throw new BusinessRuleException("Only a draft requisition can be deleted. "
                    + requisition.getRequestNumber() + " is " + requisition.getStatus());
        }
        if (quotations.existsByRequisitionRequisitionId(id)) {
            throw new BusinessRuleException("This requisition has quotations and cannot be deleted");
        }
        requisitions.delete(requisition);
    }

    private PurchaseRequisition getEntity(Long id) {
        return requisitions.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase requisition", id));
    }

    private void apply(PurchaseRequisition requisition, RequisitionDto.Request request) {
        ServiceSupport.requireNotBefore(request.requiredDate(), request.requestDate(), "requiredDate",
                "Required date cannot be before the request date");
        Product product = products.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", request.productId()));
        if (!product.isActive()) {
            throw new BusinessRuleException("productId", product.getProductName() + " is inactive");
        }
        requisition.setRequestDate(request.requestDate());
        requisition.setDepartment(request.department().trim());
        requisition.setRequestedBy(request.requestedBy().trim());
        requisition.setRequiredDate(request.requiredDate());
        requisition.setProduct(product);
        requisition.setQuantity(request.quantity());
        requisition.setEstimatedPrice(request.estimatedPrice());
        requisition.setRemarks(ServiceSupport.trimToNull(request.remarks()));
    }
}

package com.procurement.service;

import com.procurement.dto.PurchaseOrderDto;
import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseOrderStatus;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.QuotationStatus;
import com.procurement.entity.RequisitionStatus;
import com.procurement.entity.Supplier;
import com.procurement.entity.SupplierStatus;
import com.procurement.exception.BusinessRuleException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import com.procurement.repository.SupplierRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PurchaseOrderService {

    private final PurchaseOrderRepository orders;
    private final SupplierRepository suppliers;
    private final PurchaseRequisitionRepository requisitions;
    private final QuotationRepository quotations;

    public PurchaseOrderService(PurchaseOrderRepository orders, SupplierRepository suppliers,
                                PurchaseRequisitionRepository requisitions, QuotationRepository quotations) {
        this.orders = orders;
        this.suppliers = suppliers;
        this.requisitions = requisitions;
        this.quotations = quotations;
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrderDto.Response> findAll(String search, PurchaseOrderStatus status, Long requisitionId) {
        return orders.search(ServiceSupport.likePattern(search), status, requisitionId).stream()
                .map(PurchaseOrderDto.Response::from).toList();
    }

    @Transactional(readOnly = true)
    public PurchaseOrderDto.Response findById(Long id) {
        return PurchaseOrderDto.Response.from(getEntity(id));
    }

    public PurchaseOrderDto.Response create(PurchaseOrderDto.Request request) {
        PurchaseOrder order = new PurchaseOrder();
        applyAll(order, request);
        long sequence = orders.findTopByOrderByPurchaseOrderIdDesc()
                .map(PurchaseOrder::getPurchaseOrderId).orElse(0L) + 1;
        order.setPoNumber(ServiceSupport.documentNumber("PO", request.orderDate().getYear(), sequence));
        PurchaseOrder saved = orders.save(order);

        PurchaseRequisition requisition = saved.getRequisition();
        requisition.setStatus(RequisitionStatus.ORDERED);
        requisitions.save(requisition);
        return PurchaseOrderDto.Response.from(saved);
    }

    /**
     * A draft order can be edited, but stays with its requisition. Once the order has been issued only
     * the expected delivery date can change, because the supplier already holds the other terms.
     */
    public PurchaseOrderDto.Response update(Long id, PurchaseOrderDto.Request request) {
        PurchaseOrder order = getEntity(id);
        if (order.getStatus() == PurchaseOrderStatus.DRAFT) {
            if (!order.getRequisition().getRequisitionId().equals(request.requisitionId())) {
                throw new BusinessRuleException("requisitionId",
                        "The requisition of an existing order cannot be changed");
            }
            applyAll(order, request);
        } else if (PurchaseOrderStatus.OPEN.contains(order.getStatus())) {
            requireOnlyDeliveryDateChanged(order, request);
            applyDeliveryDate(order, request);
        } else {
            throw new BusinessRuleException(order.getPoNumber() + " is " + order.getStatus()
                    + " and can no longer be edited");
        }
        return PurchaseOrderDto.Response.from(orders.save(order));
    }

    public PurchaseOrderDto.Response changeStatus(Long id, PurchaseOrderStatus next) {
        PurchaseOrder order = getEntity(id);
        if (!order.getStatus().nextStatuses().contains(next)) {
            throw new BusinessRuleException("status",
                    "An order cannot move from " + order.getStatus() + " to " + next);
        }
        order.setStatus(next);
        PurchaseOrder saved = orders.save(order);
        if (next == PurchaseOrderStatus.CANCELLED) {
            reopenRequisitionIfNoOrders(saved);
        }
        return PurchaseOrderDto.Response.from(saved);
    }

    public void delete(Long id) {
        PurchaseOrder order = getEntity(id);
        if (order.getStatus() != PurchaseOrderStatus.DRAFT) {
            throw new BusinessRuleException("Only a draft purchase order can be deleted. "
                    + order.getPoNumber() + " is " + order.getStatus() + ", so cancel it instead.");
        }
        orders.delete(order);
        reopenRequisitionIfNoOrders(order);
    }

    private PurchaseOrder getEntity(Long id) {
        return orders.findById(id).orElseThrow(() -> new ResourceNotFoundException("Purchase order", id));
    }

    /** When the last live order is cancelled or deleted, the requisition becomes available to order again. */
    private void reopenRequisitionIfNoOrders(PurchaseOrder removed) {
        PurchaseRequisition requisition = removed.getRequisition();
        boolean hasOtherOrder = orders.findByRequisitionRequisitionId(requisition.getRequisitionId()).stream()
                .anyMatch(o -> !o.getPurchaseOrderId().equals(removed.getPurchaseOrderId())
                        && o.getStatus() != PurchaseOrderStatus.CANCELLED);
        if (!hasOtherOrder && requisition.getStatus() == RequisitionStatus.ORDERED) {
            requisition.setStatus(RequisitionStatus.APPROVED);
            requisitions.save(requisition);
        }
    }

    private static void requireOnlyDeliveryDateChanged(PurchaseOrder order, PurchaseOrderDto.Request request) {
        Long quotationId = order.getQuotation() == null ? null : order.getQuotation().getQuotationId();
        boolean unchanged = order.getSupplier().getSupplierId().equals(request.supplierId())
                && order.getRequisition().getRequisitionId().equals(request.requisitionId())
                && Objects.equals(quotationId, request.quotationId())
                && order.getOrderDate().equals(request.orderDate())
                && order.getQuantity().equals(request.quantity())
                && order.getTotalAmount().compareTo(request.totalAmount()) == 0;
        if (!unchanged) {
            throw new BusinessRuleException("Only the expected delivery date can change after an order is issued");
        }
    }

    private static void applyDeliveryDate(PurchaseOrder order, PurchaseOrderDto.Request request) {
        ServiceSupport.requireNotBefore(request.expectedDeliveryDate(), request.orderDate(),
                "expectedDeliveryDate", "Expected delivery date cannot be before the order date");
        order.setExpectedDeliveryDate(request.expectedDeliveryDate());
    }

    private void applyAll(PurchaseOrder order, PurchaseOrderDto.Request request) {
        applyDeliveryDate(order, request);

        Supplier supplier = suppliers.findById(request.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", request.supplierId()));
        if (supplier.getStatus() != SupplierStatus.ACTIVE) {
            throw new BusinessRuleException("supplierId", supplier.getCompanyName() + " is inactive");
        }

        PurchaseRequisition requisition = requisitions.findById(request.requisitionId())
                .orElseThrow(() -> new ResourceNotFoundException("Purchase requisition", request.requisitionId()));
        if (requisition.getStatus() != RequisitionStatus.APPROVED
                && requisition.getStatus() != RequisitionStatus.ORDERED) {
            throw new BusinessRuleException("requisitionId",
                    "Orders can be created only for an approved requisition. "
                            + requisition.getRequestNumber() + " is " + requisition.getStatus());
        }
        requireWithinRequisitionQuantity(order, requisition, request.quantity());

        order.setSupplier(supplier);
        order.setRequisition(requisition);
        order.setQuotation(resolveQuotation(request));
        order.setOrderDate(request.orderDate());
        order.setQuantity(request.quantity());
        order.setTotalAmount(request.totalAmount());
    }

    private void requireWithinRequisitionQuantity(PurchaseOrder order, PurchaseRequisition requisition,
                                                  int quantity) {
        int alreadyOrdered = orders.findByRequisitionRequisitionId(requisition.getRequisitionId()).stream()
                .filter(o -> !o.getPurchaseOrderId().equals(order.getPurchaseOrderId()))
                .filter(o -> o.getStatus() != PurchaseOrderStatus.CANCELLED)
                .mapToInt(PurchaseOrder::getQuantity).sum();
        int remaining = requisition.getQuantity() - alreadyOrdered;
        if (quantity > remaining) {
            throw new BusinessRuleException("quantity", "Only " + remaining + " of " + requisition.getQuantity()
                    + " requested units are left to order");
        }
    }

    private Quotation resolveQuotation(PurchaseOrderDto.Request request) {
        if (request.quotationId() == null) {
            return null;
        }
        Quotation quotation = quotations.findById(request.quotationId())
                .orElseThrow(() -> new ResourceNotFoundException("Quotation", request.quotationId()));
        if (quotation.getStatus() != QuotationStatus.ACCEPTED) {
            throw new BusinessRuleException("quotationId", "Accept the quotation before ordering from it");
        }
        if (!quotation.getSupplier().getSupplierId().equals(request.supplierId())
                || !quotation.getRequisition().getRequisitionId().equals(request.requisitionId())) {
            throw new BusinessRuleException("quotationId",
                    "The quotation belongs to a different supplier or requisition");
        }
        return quotation;
    }
}

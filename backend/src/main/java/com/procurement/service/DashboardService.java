package com.procurement.service;

import com.procurement.dto.DashboardResponse;
import com.procurement.dto.PurchaseOrderDto;
import com.procurement.entity.PurchaseOrderStatus;
import com.procurement.entity.QuotationStatus;
import com.procurement.entity.RequisitionStatus;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    /** Requisitions that still need a decision or an order. */
    private static final List<RequisitionStatus> OPEN_REQUISITIONS =
            List.of(RequisitionStatus.SUBMITTED, RequisitionStatus.APPROVED);

    private static final int UPCOMING_DAYS = 14;

    private final PurchaseRequisitionRepository requisitions;
    private final QuotationRepository quotations;
    private final PurchaseOrderRepository orders;

    public DashboardService(PurchaseRequisitionRepository requisitions, QuotationRepository quotations,
                            PurchaseOrderRepository orders) {
        this.requisitions = requisitions;
        this.quotations = quotations;
        this.orders = orders;
    }

    public DashboardResponse getSummary() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (RequisitionStatus status : RequisitionStatus.values()) {
            byStatus.put(status.name(), requisitions.countByStatus(status));
        }

        List<PurchaseOrderDto.Response> open = orders.findWithDetailsByStatusIn(PurchaseOrderStatus.OPEN).stream()
                .map(PurchaseOrderDto.Response::from).toList();
        LocalDate limit = LocalDate.now().plusDays(UPCOMING_DAYS);

        return new DashboardResponse(
                requisitions.countByStatusIn(OPEN_REQUISITIONS),
                quotations.countByStatus(QuotationStatus.RECEIVED),
                orders.countByStatusIn(PurchaseOrderStatus.OPEN),
                orders.sumTotalAmountByStatusIn(PurchaseOrderStatus.OPEN),
                byStatus,
                open.stream().filter(PurchaseOrderDto.Response::delayed).toList(),
                open.stream().filter(o -> !o.delayed() && !o.expectedDeliveryDate().isAfter(limit)).toList());
    }
}

package com.procurement.repository;

import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseOrderStatus;
import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    boolean existsBySupplierSupplierId(Long supplierId);

    long countByStatusIn(Collection<PurchaseOrderStatus> statuses);

    Optional<PurchaseOrder> findTopByOrderByPurchaseOrderIdDesc();

    List<PurchaseOrder> findByRequisitionRequisitionId(Long requisitionId);

    @Query("select coalesce(sum(o.totalAmount), 0) from PurchaseOrder o where o.status in :statuses")
    BigDecimal sumTotalAmountByStatusIn(@Param("statuses") Collection<PurchaseOrderStatus> statuses);

    @Query("""
            select o from PurchaseOrder o
              join fetch o.supplier
              join fetch o.requisition r
              join fetch r.product
              left join fetch o.quotation
            where o.status in :statuses
            order by o.expectedDeliveryDate
            """)
    List<PurchaseOrder> findWithDetailsByStatusIn(@Param("statuses") Collection<PurchaseOrderStatus> statuses);

    @Query("""
            select o from PurchaseOrder o
              join fetch o.supplier s
              join fetch o.requisition r
              join fetch r.product p
              left join fetch o.quotation
            where (:status is null or o.status = :status)
              and (:requisitionId is null or r.requisitionId = :requisitionId)
              and (lower(o.poNumber) like :search
                or lower(s.companyName) like :search
                or lower(r.requestNumber) like :search
                or lower(p.productName) like :search)
            order by o.purchaseOrderId desc
            """)
    List<PurchaseOrder> search(@Param("search") String search,
                               @Param("status") PurchaseOrderStatus status,
                               @Param("requisitionId") Long requisitionId);
}

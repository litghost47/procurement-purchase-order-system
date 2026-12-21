package com.procurement.repository;

import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.RequisitionStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition, Long> {

    boolean existsByProductProductId(Long productId);

    long countByStatus(RequisitionStatus status);

    long countByStatusIn(Collection<RequisitionStatus> statuses);

    Optional<PurchaseRequisition> findTopByOrderByRequisitionIdDesc();

    @Query("""
            select r from PurchaseRequisition r join fetch r.product p
            where (:status is null or r.status = :status)
              and (lower(r.requestNumber) like :search
                or lower(r.department) like :search
                or lower(r.requestedBy) like :search
                or lower(p.productName) like :search)
            order by r.requisitionId desc
            """)
    List<PurchaseRequisition> search(@Param("search") String search, @Param("status") RequisitionStatus status);
}

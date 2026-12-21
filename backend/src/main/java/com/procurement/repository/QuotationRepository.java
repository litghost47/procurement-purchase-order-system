package com.procurement.repository;

import com.procurement.entity.Quotation;
import com.procurement.entity.QuotationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    boolean existsByQuotationNumberIgnoreCase(String quotationNumber);

    boolean existsByQuotationNumberIgnoreCaseAndQuotationIdNot(String quotationNumber, Long quotationId);

    boolean existsBySupplierSupplierId(Long supplierId);

    boolean existsByRequisitionRequisitionId(Long requisitionId);

    long countByStatus(QuotationStatus status);

    List<Quotation> findByRequisitionRequisitionIdAndStatus(Long requisitionId, QuotationStatus status);

    @Query("""
            select q from Quotation q
              join fetch q.supplier s
              join fetch q.requisition r
              join fetch r.product p
            where (:status is null or q.status = :status)
              and (:requisitionId is null or r.requisitionId = :requisitionId)
              and (lower(q.quotationNumber) like :search
                or lower(s.companyName) like :search
                or lower(r.requestNumber) like :search
                or lower(p.productName) like :search)
            order by q.quotationId desc
            """)
    List<Quotation> search(@Param("search") String search,
                           @Param("status") QuotationStatus status,
                           @Param("requisitionId") Long requisitionId);
}

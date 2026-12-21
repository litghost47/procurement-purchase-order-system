package com.procurement.service;

import com.procurement.dto.SupplierDto;
import com.procurement.entity.Supplier;
import com.procurement.entity.SupplierStatus;
import com.procurement.exception.BusinessRuleException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.QuotationRepository;
import com.procurement.repository.SupplierRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository suppliers;
    private final QuotationRepository quotations;
    private final PurchaseOrderRepository orders;

    public SupplierService(SupplierRepository suppliers, QuotationRepository quotations,
                           PurchaseOrderRepository orders) {
        this.suppliers = suppliers;
        this.quotations = quotations;
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public List<SupplierDto.Response> findAll(String search, SupplierStatus status) {
        return suppliers.search(ServiceSupport.likePattern(search), status).stream()
                .map(SupplierDto.Response::from).toList();
    }

    @Transactional(readOnly = true)
    public SupplierDto.Response findById(Long id) {
        return SupplierDto.Response.from(getEntity(id));
    }

    public SupplierDto.Response create(SupplierDto.Request request) {
        if (suppliers.existsBySupplierCodeIgnoreCase(request.supplierCode().trim())) {
            throw duplicateCode(request);
        }
        Supplier supplier = new Supplier();
        apply(supplier, request);
        return SupplierDto.Response.from(suppliers.save(supplier));
    }

    public SupplierDto.Response update(Long id, SupplierDto.Request request) {
        Supplier supplier = getEntity(id);
        if (suppliers.existsBySupplierCodeIgnoreCaseAndSupplierIdNot(request.supplierCode().trim(), id)) {
            throw duplicateCode(request);
        }
        apply(supplier, request);
        return SupplierDto.Response.from(suppliers.save(supplier));
    }

    /** A supplier used by a quotation or order cannot be deleted; it can be made inactive instead. */
    public void delete(Long id) {
        Supplier supplier = getEntity(id);
        if (quotations.existsBySupplierSupplierId(id) || orders.existsBySupplierSupplierId(id)) {
            throw new BusinessRuleException(supplier.getCompanyName()
                    + " is used by quotations or purchase orders and cannot be deleted. "
                    + "Set the status to Inactive instead.");
        }
        suppliers.delete(supplier);
    }

    private Supplier getEntity(Long id) {
        return suppliers.findById(id).orElseThrow(() -> new ResourceNotFoundException("Supplier", id));
    }

    private static BusinessRuleException duplicateCode(SupplierDto.Request request) {
        return new BusinessRuleException("supplierCode",
                "Supplier code " + request.supplierCode().trim() + " is already in use");
    }

    private static void apply(Supplier supplier, SupplierDto.Request request) {
        supplier.setSupplierCode(request.supplierCode().trim().toUpperCase());
        supplier.setCompanyName(request.companyName().trim());
        supplier.setContactPerson(request.contactPerson().trim());
        supplier.setEmail(request.email().trim());
        supplier.setPhone(request.phone().trim());
        supplier.setAddress(ServiceSupport.trimToNull(request.address()));
        supplier.setCity(request.city().trim());
        supplier.setStatus(request.status());
    }
}

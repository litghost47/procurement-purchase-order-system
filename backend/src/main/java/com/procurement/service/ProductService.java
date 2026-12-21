package com.procurement.service;

import com.procurement.dto.ProductDto;
import com.procurement.entity.Product;
import com.procurement.exception.BusinessRuleException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.ProductRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductService {

    private final ProductRepository products;
    private final PurchaseRequisitionRepository requisitions;

    public ProductService(ProductRepository products, PurchaseRequisitionRepository requisitions) {
        this.products = products;
        this.requisitions = requisitions;
    }

    @Transactional(readOnly = true)
    public List<ProductDto.Response> findAll(String search, Boolean active) {
        return products.search(ServiceSupport.likePattern(search), active).stream()
                .map(ProductDto.Response::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto.Response findById(Long id) {
        return ProductDto.Response.from(getEntity(id));
    }

    public ProductDto.Response create(ProductDto.Request request) {
        if (products.existsBySkuIgnoreCase(request.sku().trim())) {
            throw duplicateSku(request);
        }
        Product product = new Product();
        apply(product, request);
        return ProductDto.Response.from(products.save(product));
    }

    public ProductDto.Response update(Long id, ProductDto.Request request) {
        Product product = getEntity(id);
        if (products.existsBySkuIgnoreCaseAndProductIdNot(request.sku().trim(), id)) {
            throw duplicateSku(request);
        }
        apply(product, request);
        return ProductDto.Response.from(products.save(product));
    }

    public void delete(Long id) {
        Product product = getEntity(id);
        if (requisitions.existsByProductProductId(id)) {
            throw new BusinessRuleException(product.getProductName()
                    + " is used by purchase requisitions and cannot be deleted. Mark it inactive instead.");
        }
        products.delete(product);
    }

    private Product getEntity(Long id) {
        return products.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private static BusinessRuleException duplicateSku(ProductDto.Request request) {
        return new BusinessRuleException("sku", "SKU " + request.sku().trim() + " is already in use");
    }

    private static void apply(Product product, ProductDto.Request request) {
        product.setSku(request.sku().trim().toUpperCase());
        product.setProductName(request.productName().trim());
        product.setDescription(ServiceSupport.trimToNull(request.description()));
        product.setUnit(request.unit().trim());
        product.setStandardPrice(request.standardPrice());
        product.setActive(request.active());
    }
}

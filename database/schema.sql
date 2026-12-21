-- Procurement and Purchase Order Management System
-- MySQL 8 schema. WARNING: running this file drops and recreates the five tables.

CREATE DATABASE IF NOT EXISTS procurement_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE procurement_db;

DROP TABLE IF EXISTS purchase_order;
DROP TABLE IF EXISTS quotation;
DROP TABLE IF EXISTS purchase_requisition;
DROP TABLE IF EXISTS product;
DROP TABLE IF EXISTS supplier;

CREATE TABLE supplier (
  supplier_id    BIGINT       NOT NULL AUTO_INCREMENT,
  supplier_code  VARCHAR(20)  NOT NULL,
  company_name   VARCHAR(120) NOT NULL,
  contact_person VARCHAR(80)  NOT NULL,
  email          VARCHAR(120) NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  address        VARCHAR(255) NULL,
  city           VARCHAR(60)  NOT NULL,
  status         VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
  PRIMARY KEY (supplier_id),
  CONSTRAINT uk_supplier_code UNIQUE (supplier_code),
  CONSTRAINT ck_supplier_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE = InnoDB;

CREATE TABLE product (
  product_id     BIGINT         NOT NULL AUTO_INCREMENT,
  sku            VARCHAR(30)    NOT NULL,
  product_name   VARCHAR(120)   NOT NULL,
  description    VARCHAR(500)   NULL,
  unit           VARCHAR(20)    NOT NULL,
  standard_price DECIMAL(12, 2) NOT NULL,
  active         BOOLEAN        NOT NULL DEFAULT TRUE,
  PRIMARY KEY (product_id),
  CONSTRAINT uk_product_sku UNIQUE (sku),
  CONSTRAINT ck_product_price CHECK (standard_price > 0)
) ENGINE = InnoDB;

-- One requisition is raised per product, which keeps the design within five entities.
CREATE TABLE purchase_requisition (
  requisition_id  BIGINT         NOT NULL AUTO_INCREMENT,
  request_number  VARCHAR(20)    NOT NULL,
  request_date    DATE           NOT NULL,
  department      VARCHAR(60)    NOT NULL,
  requested_by    VARCHAR(80)    NOT NULL,
  required_date   DATE           NOT NULL,
  product_id      BIGINT         NOT NULL,
  quantity        INT            NOT NULL,
  estimated_price DECIMAL(12, 2) NOT NULL COMMENT 'Estimated price per unit',
  status          VARCHAR(20)    NOT NULL DEFAULT 'DRAFT',
  remarks         VARCHAR(500)   NULL,
  PRIMARY KEY (requisition_id),
  CONSTRAINT uk_requisition_number UNIQUE (request_number),
  CONSTRAINT fk_requisition_product FOREIGN KEY (product_id) REFERENCES product (product_id),
  CONSTRAINT ck_requisition_quantity CHECK (quantity > 0),
  CONSTRAINT ck_requisition_price CHECK (estimated_price > 0),
  CONSTRAINT ck_requisition_dates CHECK (required_date >= request_date),
  CONSTRAINT ck_requisition_status CHECK (status IN
    ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'ORDERED', 'CLOSED')),
  INDEX ix_requisition_status (status)
) ENGINE = InnoDB;

CREATE TABLE quotation (
  quotation_id     BIGINT         NOT NULL AUTO_INCREMENT,
  quotation_number VARCHAR(30)    NOT NULL,
  supplier_id      BIGINT         NOT NULL,
  requisition_id   BIGINT         NOT NULL,
  quotation_date   DATE           NOT NULL,
  validity_date    DATE           NOT NULL,
  quoted_amount    DECIMAL(14, 2) NOT NULL COMMENT 'Total for the full requisition quantity',
  delivery_days    INT            NOT NULL,
  status           VARCHAR(20)    NOT NULL DEFAULT 'RECEIVED',
  PRIMARY KEY (quotation_id),
  CONSTRAINT uk_quotation_number UNIQUE (quotation_number),
  CONSTRAINT fk_quotation_supplier FOREIGN KEY (supplier_id) REFERENCES supplier (supplier_id),
  CONSTRAINT fk_quotation_requisition FOREIGN KEY (requisition_id)
    REFERENCES purchase_requisition (requisition_id),
  CONSTRAINT ck_quotation_amount CHECK (quoted_amount > 0),
  CONSTRAINT ck_quotation_days CHECK (delivery_days >= 0),
  CONSTRAINT ck_quotation_dates CHECK (validity_date >= quotation_date),
  CONSTRAINT ck_quotation_status CHECK (status IN ('RECEIVED', 'ACCEPTED', 'REJECTED')),
  INDEX ix_quotation_status (status)
) ENGINE = InnoDB;

CREATE TABLE purchase_order (
  purchase_order_id      BIGINT         NOT NULL AUTO_INCREMENT,
  po_number              VARCHAR(20)    NOT NULL,
  supplier_id            BIGINT         NOT NULL,
  requisition_id         BIGINT         NOT NULL,
  quotation_id           BIGINT         NULL COMMENT 'Optional link to the accepted quotation',
  order_date             DATE           NOT NULL,
  expected_delivery_date DATE           NOT NULL,
  quantity               INT            NOT NULL,
  total_amount           DECIMAL(14, 2) NOT NULL,
  status                 VARCHAR(20)    NOT NULL DEFAULT 'DRAFT',
  PRIMARY KEY (purchase_order_id),
  CONSTRAINT uk_po_number UNIQUE (po_number),
  CONSTRAINT fk_order_supplier FOREIGN KEY (supplier_id) REFERENCES supplier (supplier_id),
  CONSTRAINT fk_order_requisition FOREIGN KEY (requisition_id)
    REFERENCES purchase_requisition (requisition_id),
  CONSTRAINT fk_order_quotation FOREIGN KEY (quotation_id) REFERENCES quotation (quotation_id),
  CONSTRAINT ck_order_quantity CHECK (quantity > 0),
  CONSTRAINT ck_order_amount CHECK (total_amount > 0),
  CONSTRAINT ck_order_dates CHECK (expected_delivery_date >= order_date),
  CONSTRAINT ck_order_status CHECK (status IN
    ('DRAFT', 'ISSUED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED')),
  INDEX ix_order_status (status)
) ENGINE = InnoDB;

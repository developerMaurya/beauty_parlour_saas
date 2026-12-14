CREATE TABLE "customer_wishlist_items" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "itemType" TEXT NOT NULL DEFAULT 'SERVICE',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_wishlist_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "customer_wishlist_items_tenantId_customerId_createdAt_idx"
    ON "customer_wishlist_items"("tenantId", "customerId", "createdAt");

ALTER TABLE "customer_wishlist_items"
    ADD CONSTRAINT "customer_wishlist_items_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "customers"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Order" ADD COLUMN "deliveryZoneName" TEXT;

CREATE TABLE "DeliveryZone" (
  "id" TEXT NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'Federal Capital Territory (FCT)',
  "name" TEXT NOT NULL,
  "fee" INTEGER NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DeliveryZone_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DeliveryZone_state_name_key" ON "DeliveryZone"("state", "name");
CREATE INDEX "DeliveryZone_state_active_sortOrder_idx" ON "DeliveryZone"("state", "active", "sortOrder");

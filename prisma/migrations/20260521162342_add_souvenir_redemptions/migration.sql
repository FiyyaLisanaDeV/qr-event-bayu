-- CreateTable
CREATE TABLE "SouvenirRedemption" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "scannedById" TEXT NOT NULL,
    "counterName" TEXT,
    "deviceId" TEXT,
    "notes" TEXT,
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SouvenirRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SouvenirRedemption_eventId_idx" ON "SouvenirRedemption"("eventId");

-- CreateIndex
CREATE INDEX "SouvenirRedemption_guestId_idx" ON "SouvenirRedemption"("guestId");

-- CreateIndex
CREATE UNIQUE INDEX "SouvenirRedemption_eventId_guestId_key" ON "SouvenirRedemption"("eventId", "guestId");

-- AddForeignKey
ALTER TABLE "SouvenirRedemption" ADD CONSTRAINT "SouvenirRedemption_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouvenirRedemption" ADD CONSTRAINT "SouvenirRedemption_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouvenirRedemption" ADD CONSTRAINT "SouvenirRedemption_scannedById_fkey" FOREIGN KEY ("scannedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

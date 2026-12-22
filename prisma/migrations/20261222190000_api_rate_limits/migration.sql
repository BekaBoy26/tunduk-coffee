CREATE TABLE "api_rate_limits" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0,
  "reset_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "api_rate_limits_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "api_rate_limits_reset_at_idx" ON "api_rate_limits"("reset_at");

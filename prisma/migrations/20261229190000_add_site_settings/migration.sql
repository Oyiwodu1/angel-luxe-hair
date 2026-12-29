CREATE TABLE "SiteSettings" (
  "id" TEXT NOT NULL DEFAULT 'homepage',
  "logoUrl" TEXT,
  "heroVideoUrl" TEXT,
  "heroImageUrl" TEXT,
  "categoryImages" JSONB NOT NULL DEFAULT '{}',
  "promoBannerText" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);
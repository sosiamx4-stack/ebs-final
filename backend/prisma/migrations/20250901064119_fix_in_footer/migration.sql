-- CreateTable
CREATE TABLE "footer_content" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL DEFAULT 'Ethiopian EBIMS Society',
    "companyDescription" TEXT NOT NULL DEFAULT 'Advancing the Ethiopian construction industry through Building Information Modeling. We bring innovation, collaboration, and excellence to every project.',
    "quickLinks" TEXT NOT NULL DEFAULT '[]',
    "socialLinks" TEXT NOT NULL DEFAULT '{}',
    "copyrightText" TEXT NOT NULL DEFAULT '© 2024 Ethiopian EBIMS Society. All rights reserved.',
    "privacyPolicyUrl" TEXT NOT NULL DEFAULT '/privacy',
    "termsOfServiceUrl" TEXT NOT NULL DEFAULT '/terms',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "footer_content_pkey" PRIMARY KEY ("id")
);

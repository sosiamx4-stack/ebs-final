-- Add price column to membership_types table
ALTER TABLE "membership_types" ADD COLUMN "price" TEXT;

-- Update existing records with default prices (optional)
-- You can customize these default values based on your needs
UPDATE "membership_types" SET "price" = 'Contact for pricing' WHERE "price" IS NULL;

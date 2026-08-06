-- The application creates new accounts in PENDING state until payment is confirmed.
ALTER TYPE "UserStatus" ADD VALUE IF NOT EXISTS 'PENDING';

import { redis, setJSON, getJSON } from './redis';
import crypto from 'crypto';

// License key format: AEGIS-{TIER}-{XXXX}-{XXXX}
// Tier: PRO, VIP, ENTERPRISE (based on amount/plan)
export function generateLicenseKey(tier: 'PRO' | 'VIP' | 'ENTERPRISE' = 'PRO'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomPart1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const randomPart2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `AEGIS-${tier}-${randomPart1}-${randomPart2}`;
}

export function determineTier(amount: number): 'PRO' | 'VIP' | 'ENTERPRISE' {
  // Amount is in kobo (Nigerian currency) - 100 kobo = 1 NGN
  // Pricing tiers:
  // PRO: ₦50,000/month = 5,000,000 kobo
  // VIP: ₦200,000/quarter = 20,000,000 kobo
  // ENTERPRISE: ₦300,000 = 30,000,000 kobo
  // Thresholds (in kobo):
  // - ENTERPRISE: >= 25,000,000 (₦250,000+)
  // - VIP: >= 15,000,000 (₦150,000+)
  // - PRO: < 15,000,000 (₦150,000)
  if (amount >= 25000000) { // ₦250,000+ (ENTERPRISE tier)
    return 'ENTERPRISE';
  } else if (amount >= 15000000) { // ₦150,000+ (VIP tier)
    return 'VIP';
  }
  return 'PRO'; // Below ₦150,000 (PRO tier)
}

// Master account ID that bypasses license checks
export const MASTER_ACCOUNT_ID = '10012924517';

// Paystack secret key
export const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export interface LicenseData {
  key: string;
  email: string;
  tier: string;
  status: 'active' | 'inactive';
  createdAt: string;
  metadata: any;
  accountId?: string;
  reference?: string;
}

/**
 * Normalize email for consistent lookups
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/**
 * Save license to Redis with all indexes
 */
export async function saveLicense(key: string, email: string, tier: string, metadata: any) {
  const normalizedEmail = normalizeEmail(email);
  const licenseData: LicenseData = {
    key,
    email: normalizedEmail,
    tier,
    status: 'active',
    createdAt: new Date().toISOString(),
    metadata,
    reference: metadata?.reference,
  };

  // Save license by key
  await setJSON(`license:${key}`, licenseData);

  // Save email -> key mapping
  await setJSON(`email:${normalizedEmail}`, { key, tier, status: 'active' });

  // Save reference -> key mapping for idempotency
  if (metadata?.reference) {
    await setJSON(`ref:${metadata.reference}`, { key, email: normalizedEmail, tier, status: 'active' });
  }
}

/**
 * Deactivate license by key
 */
export async function deactivateLicense(key: string) {
  const existing = await getJSON<LicenseData>(`license:${key}`);
  if (existing) {
    await setJSON(`license:${key}`, { ...existing, status: 'inactive' });
    await setJSON(`email:${existing.email}`, { key: existing.key, tier: existing.tier, status: 'inactive' });
    if (existing.reference) {
      await setJSON(`ref:${existing.reference}`, { ...existing, status: 'inactive' });
    }
  }
}

/**
 * Check if reference was already processed (idempotency)
 * Returns existing license if reference was already processed
 */
export async function getLicenseByReference(reference: string): Promise<LicenseData | null> {
  const refData = await getJSON<{ key: string; email: string; tier: string; status: string }>(`ref:${reference}`);
  if (!refData?.key) return null;

  const license = await getJSON<LicenseData>(`license:${refData.key}`);
  return license || null;
}

/**
 * Get license by email (normalized)
 */
export async function getLicenseByEmail(email: string): Promise<LicenseData | null> {
  const normalizedEmail = normalizeEmail(email);
  const emailData = await getJSON<{ key: string }>(`email:${normalizedEmail}`);
  if (!emailData?.key) return null;

  return getJSON<LicenseData>(`license:${emailData.key}`);
}

/**
 * Validate license key
 */
export async function validateLicenseKey(key: string): Promise<{ valid: boolean; license?: LicenseData; error?: string }> {
  const license = await getJSON<LicenseData>(`license:${key.toUpperCase()}`);

  if (!license) {
    return { valid: false, error: 'License key not found' };
  }

  if (license.status !== 'active') {
    return { valid: false, error: 'License is inactive or expired' };
  }

  return { valid: true, license };
}

/**
 * Provision license from Paystack transaction data
 * Handles idempotency via reference - returns existing license if reference was already processed
 */
export async function provisionLicenseFromPaystack(data: any): Promise<{ license: LicenseData; created: boolean }> {
  const email = data.customer?.email;
  const amount = data.amount; // in kobo
  const reference = data.reference;

  if (!email) {
    throw new Error('No customer email in Paystack data');
  }

  if (!reference) {
    throw new Error('No reference in Paystack data');
  }

  // Check idempotency - has this reference already been processed?
  const existingByRef = await getLicenseByReference(reference);
  if (existingByRef) {
    console.log(`[LICENSE] Reference ${reference} already processed, returning existing license: ${existingByRef.key}`);
    return { license: existingByRef, created: false };
  }

  // Determine tier and generate key
  const tier = determineTier(amount);
  const licenseKey = generateLicenseKey(tier);
  const normalizedEmail = normalizeEmail(email);

  // Save license with all indexes
  await saveLicense(licenseKey, email, tier, {
    reference,
    amount,
    plan: data.plan || data.metadata?.plan,
    paidAt: data.paid_at,
    channel: data.channel,
    subscriptionCode: data.subscription_code,
    nextPaymentDate: data.next_payment_date,
    planCode: data.plan?.plan_code,
  });

  console.log(`[LICENSE] Generated new license: ${licenseKey} for ${normalizedEmail} (${tier})`);

  const license = await getJSON<LicenseData>(`license:${licenseKey}`);
  return { license: license!, created: true };
}

/**
 * Deactivate license by reference (for subscription cancel/disable)
 */
export async function deactivateLicenseByReference(reference: string): Promise<boolean> {
  const refData = await getJSON<{ key: string }>(`ref:${reference}`);
  if (refData?.key) {
    await deactivateLicense(refData.key);
    return true;
  }
  return false;
}
import { redis, setJSON, getJSON } from './redis';
import crypto from 'crypto';

// License key format: AEGIS-{TIER}-{XXXX}-{XXXX}
// Tier: PRO, VIP, ENTERPRISE (based on amount/plan)
export function generateLicenseKey(tier: 'PRO' | 'VIP' | 'ENTERPRISE' = 'PRO'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  // Use crypto.randomBytes for cryptographically secure random generation
  const randomBytes1 = crypto.randomBytes(4);
  const randomBytes2 = crypto.randomBytes(4);
  const randomPart1 = Array.from(randomBytes1, (b) => chars[b % chars.length]).join('');
  const randomPart2 = Array.from(randomBytes2, (b) => chars[b % chars.length]).join('');
  return `AEGIS-${tier}-${randomPart1}-${randomPart2}`;
}

export function determineTier(amount: number): 'PRO' | 'VIP' | 'ENTERPRISE' {
  // Amount is in kobo (Nigerian currency) - 100 kobo = 1 NGN
  // Selar pricing tiers:
  // PRO: ₦72,000/month = 7,200,000 kobo
  // VIP: ₦800,000/quarter = 80,000,000 kobo
  // ENTERPRISE: ₦1,800,000/year = 180,000,000 kobo
  // Thresholds (in kobo):
  // - ENTERPRISE: >= 150,000,000 (₦1,500,000+)
  // - VIP: >= 50,000,000 (₦500,000+)
  // - PRO: < 50,000,000 (₦500,000)
  if (amount >= 150000000) { // ₦1,500,000+ (ENTERPRISE tier)
    return 'ENTERPRISE';
  } else if (amount >= 50000000) { // ₦500,000+ (VIP tier)
    return 'VIP';
  }
  return 'PRO'; // Below ₦500,000 (PRO tier)
}

// Master license key that bypasses license checks
export const MASTER_LICENSE_KEY = process.env.MASTER_LICENSE_KEY || '';

// Paystack secret key (legacy)
export const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

// Selar webhook secret
export const SELAR_WEBHOOK_SECRET = process.env.SELAR_WEBHOOK_SECRET;

/**
 * Check if a license key is the master license key (timing-safe comparison)
 */
export function isMasterLicenseKey(key: string): boolean {
  if (!MASTER_LICENSE_KEY) return false;
  // Timing-safe comparison to prevent timing attacks
  if (key.length !== MASTER_LICENSE_KEY.length) return false;
  let result = 0;
  for (let i = 0; i < key.length; i++) {
    result |= key.charCodeAt(i) ^ MASTER_LICENSE_KEY.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Verify Selar webhook signature (timing-safe comparison)
 */
export function verifySelarWebhookSignature(payload: string, signature: string): boolean {
  if (!SELAR_WEBHOOK_SECRET) return false;
  const expectedSignature = crypto.createHmac('sha256', SELAR_WEBHOOK_SECRET).update(payload).digest('hex');
  if (signature.length !== expectedSignature.length) return false;
  let result = 0;
  for (let i = 0; i < signature.length; i++) {
    result |= signature.charCodeAt(i) ^ expectedSignature.charCodeAt(i);
  }
  return result === 0;
}

export interface LicenseData {
  key: string;
  email: string;
  tier: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  metadata: any;
  accountId?: string;
  reference?: string;
  boundAccounts?: string[];
  portalPin?: string;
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
export async function saveLicense(key: string, email: string, tier: string, metadata: any, existingLicense?: Partial<LicenseData>) {
  const normalizedEmail = normalizeEmail(email);
  const now = new Date().toISOString();

  const licenseData: LicenseData = {
    key,
    email: normalizedEmail,
    tier,
    status: 'active',
    createdAt: existingLicense?.createdAt || now,
    updatedAt: now,
    expiresAt: existingLicense?.expiresAt || now,
    metadata,
    reference: metadata?.reference,
    accountId: existingLicense?.accountId,
    boundAccounts: existingLicense?.boundAccounts || [],
    portalPin: existingLicense?.portalPin,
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
 * Checks for existing active license by email and renews it preserving key, boundAccounts, accountId, portalPin
 */
export async function provisionLicenseFromPaystack(data: any): Promise<{ license: LicenseData; created: boolean }> {
  // Validate input data
  if (!data) {
    throw new Error('Missing Paystack webhook data');
  }

  const email = data.customer?.email;
  const amount = data.amount; // in kobo
  const reference = data.reference;

  if (!email) {
    throw new Error('Missing customer email in Paystack data');
  }

  if (!reference) {
    throw new Error('Missing reference in Paystack data');
  }

  // Validate email format
  if (!email.includes('@')) {
    throw new Error('Invalid email format in Paystack data');
  }

  // Validate amount
  if (typeof amount !== 'number' || amount <= 0) {
    throw new Error('Invalid or missing amount in Paystack data');
  }

  // Check idempotency - has this reference already been processed?
  const existingByRef = await getLicenseByReference(reference);
  if (existingByRef) {
    console.log(`[LICENSE] Reference ${reference} already processed, returning existing license: ${existingByRef.key}`);
    return { license: existingByRef, created: false };
  }

  // Determine tier
  const tier = determineTier(amount);
  const normalizedEmail = normalizeEmail(email);

  // Check for existing active license by email
  const existingLicense = await getLicenseByEmail(email);
  let licenseKey: string;
  let created: boolean;

  if (existingLicense && existingLicense.status === 'active') {
    // Existing active license found - preserve key and renew
    licenseKey = existingLicense.key;
    created = false;

    // Calculate new expiration: extend from max(now, existing expiresAt) by tier duration
    const now = Date.now();
    const existingExpiresAt = existingLicense.expiresAt ? new Date(existingLicense.expiresAt).getTime() : now;
    const baseTime = Math.max(now, existingExpiresAt);
    const newExpiresAt = new Date(baseTime + getTierDurationMs(tier)).toISOString();

    // Update license with new tier, extended expiration, new reference, updatedAt
    const updatedLicense: LicenseData = {
      ...existingLicense,
      tier,
      expiresAt: newExpiresAt,
      updatedAt: new Date().toISOString(),
      reference: reference, // Store new reference for idempotency
      metadata: {
        ...existingLicense.metadata,
        reference,
        amount,
        plan: data.plan || data.metadata?.plan,
        paidAt: data.paid_at,
        channel: data.channel,
        subscriptionCode: data.subscription_code,
        nextPaymentDate: data.next_payment_date,
        planCode: data.plan?.plan_code,
        renewedAt: new Date().toISOString(),
      },
    };

    // Save updated license
    await saveLicense(licenseKey, email, tier, updatedLicense.metadata, updatedLicense);

    console.log(`[LICENSE] Renewed license: ${licenseKey} for ${normalizedEmail} (${tier}), expires: ${newExpiresAt}`);
  } else {
    // No active license - generate new one
    licenseKey = generateLicenseKey(tier);
    created = true;

    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + getTierDurationMs(tier)).toISOString();

    // Save new license with all indexes
    await saveLicense(licenseKey, email, tier, {
      reference,
      amount,
      plan: data.plan || data.metadata?.plan,
      paidAt: data.paid_at,
      channel: data.channel,
      subscriptionCode: data.subscription_code,
      nextPaymentDate: data.next_payment_date,
      planCode: data.plan?.plan_code,
    }, {
      createdAt: now,
      expiresAt: now,
    });

    console.log(`[LICENSE] Generated new license: ${licenseKey} for ${normalizedEmail} (${tier})`);
  }

  const license = await getJSON<LicenseData>(`license:${licenseKey}`);
  if (!license) {
    throw new Error('License creation failed - license not found after save');
  }
  return { license, created };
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

/**
 * Get duration in milliseconds for a tier
 */
function getTierDurationMs(tier: string): number {
  switch (tier) {
    case 'PRO': return 30 * 24 * 60 * 60 * 1000; // 30 days
    case 'VIP': return 90 * 24 * 60 * 60 * 1000; // 90 days
    case 'ENTERPRISE': return 365 * 24 * 60 * 60 * 1000; // 365 days
    default: return 30 * 24 * 60 * 60 * 1000; // Default to PRO
  }
}

/**
 * Provision license from Selar transaction data
 * Handles idempotency via reference - returns existing license if reference was already processed
 * Checks for existing active license by email and renews it preserving key, boundAccounts, accountId, portalPin
 */
export async function provisionLicenseFromSelar(data: any): Promise<{ license: LicenseData; created: boolean }> {
  // Validate input data
  if (!data) {
    throw new Error('Missing Selar webhook data');
  }

  const email = data.customer?.email;
  const amount = data.amount; // in kobo
  const reference = data.reference || data.id || data.reference_id;

  if (!email) {
    throw new Error('Missing customer email in Selar data');
  }

  if (!reference) {
    throw new Error('Missing reference in Selar data');
  }

  // Validate email format
  if (!email.includes('@')) {
    throw new Error('Invalid email format in Selar data');
  }

  // Validate amount
  if (typeof amount !== 'number' || amount <= 0) {
    throw new Error('Invalid or missing amount in Selar data');
  }

  // Check idempotency - has this reference already been processed?
  const existingByRef = await getLicenseByReference(reference);
  if (existingByRef) {
    console.log(`[LICENSE] Reference ${reference} already processed, returning existing license: ${existingByRef.key}`);
    return { license: existingByRef, created: false };
  }

  // Determine tier and generate key
  const tier = determineTier(amount);
  const normalizedEmail = normalizeEmail(email);

  // Determine product code/tier from Selar product data
  const productCode = data.product?.id || data.product?.code || data.product_code || data.plan;
  let tierFromProduct = tier;
  if (productCode) {
    const code = productCode.toLowerCase();
    if (code.includes('pg97z373m6') || code.includes('pro')) tierFromProduct = 'PRO';
    else if (code.includes('gt06b09kd8') || code.includes('vip')) tierFromProduct = 'VIP';
    else if (code.includes('i83ym677ez') || code.includes('enterprise')) tierFromProduct = 'ENTERPRISE';
  }

  // Check for existing active license by email
  const existingLicense = await getLicenseByEmail(email);
  let licenseKey: string;
  let created: boolean;

  if (existingLicense && existingLicense.status === 'active') {
    // Existing active license found - preserve key and renew
    licenseKey = existingLicense.key;
    created = false;

    // Calculate new expiration: extend from max(now, existing expiresAt) by tier duration
    const now = Date.now();
    const existingExpiresAt = existingLicense.expiresAt ? new Date(existingLicense.expiresAt).getTime() : now;
    const baseTime = Math.max(now, existingExpiresAt);
    const newExpiresAt = new Date(baseTime + getTierDurationMs(tierFromProduct)).toISOString();

    // Update license with new tier, extended expiration, new reference, updatedAt
    const updatedLicense: LicenseData = {
      ...existingLicense,
      tier: tierFromProduct,
      expiresAt: newExpiresAt,
      updatedAt: new Date().toISOString(),
      reference: reference, // Store new reference for idempotency
      metadata: {
        ...existingLicense.metadata,
        reference,
        amount,
        productCode,
        plan: data.plan || data.metadata?.plan,
        paidAt: data.paid_at || data.created_at,
        channel: data.channel,
        subscriptionCode: data.subscription_code,
        nextPaymentDate: data.next_payment_date,
        planCode: data.plan?.plan_code,
        renewedAt: new Date().toISOString(),
      },
    };

    // Save updated license
    await saveLicense(licenseKey, email, tierFromProduct, updatedLicense.metadata, updatedLicense);

    console.log(`[LICENSE] Renewed license: ${licenseKey} for ${normalizedEmail} (${tierFromProduct}), expires: ${newExpiresAt}`);
  } else {
    // No active license - generate new one
    licenseKey = generateLicenseKey(tierFromProduct);
    created = true;

    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + getTierDurationMs(tierFromProduct)).toISOString();

    // Save new license with all indexes
    await saveLicense(licenseKey, email, tierFromProduct, {
      reference,
      amount,
      productCode,
      plan: data.plan || data.metadata?.plan,
      paidAt: data.paid_at || data.created_at,
      channel: data.channel,
      subscriptionCode: data.subscription_code,
      nextPaymentDate: data.next_payment_date,
      planCode: data.plan?.plan_code,
    }, {
      // Pass a pseudo-existing license to saveLicense so it sets createdAt/expiresAt correctly
      createdAt: now,
      expiresAt: now,
    });

    console.log(`[LICENSE] Generated new license: ${licenseKey} for ${normalizedEmail} (${tierFromProduct})`);
  }

  const license = await getJSON<LicenseData>(`license:${licenseKey}`);
  if (!license) {
    throw new Error('License creation failed - license not found after save');
  }
  return { license, created };
}

/**
 * Deactivate license by reference (for subscription cancel/disable) - Selar version
 */
export async function deactivateLicenseByReferenceForSelar(reference: string): Promise<boolean> {
  const refData = await getJSON<{ key: string }>(`ref:${reference}`);
  if (refData?.key) {
    await deactivateLicense(refData.key);
    return true;
  }
  return false;
}
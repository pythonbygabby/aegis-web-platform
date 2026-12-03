/**
 * Selar Gmail to Webhook Bridge
 * ==============================
 * Google Apps Script that scans Gmail every minute for Selar sale confirmation emails,
 * extracts buyer's email, product tier (PRO/VIP/ENTERPRISE), and order ID,
 * and POSTs them to the webhook endpoint with x-webhook-secret header.
 *
 * Setup Instructions:
 * 1. Copy this script to Google Apps Script (script.google.com)
 * 2. Set the required properties in Script Properties:
 *    - WEBHOOK_URL: Your webhook endpoint (e.g., https://your-app.vercel.app/api/webhook)
 *    - WEBHOOK_SECRET: Your webhook secret (matches SELAR_WEBHOOK_SECRET or MASTER_LICENSE_KEY)
 *    - GMAIL_SEARCH_QUERY: Gmail search query for Selar emails (default: 'from:selar.co subject:"sale" OR subject:"order"')
 *    - PRODUCT_MAPPING: JSON mapping of Selar product names to tiers (see default below)
 * 3. Run setup() once to initialize
 * 4. Set up a time-driven trigger to run processSelarEmails() every minute
 *
 * Expected JSON payload to webhook:
 * {
 *   "email": "buyer@example.com",
 *   "tier": "PRO" | "VIP" | "ENTERPRISE",
 *   "product_name": "AEGIS PRO Monthly",
 *   "reference": "SELAR_ORDER_123456",
 *   "amount": 72000
 * }
 */

// Default configuration - override via Script Properties
const DEFAULT_CONFIG = {
  WEBHOOK_URL: '',
  WEBHOOK_SECRET: '',
  GMAIL_SEARCH_QUERY: 'from:selar.co (subject:"sale" OR subject:"order")',
  PRODUCT_MAPPING: {
    'AEGIS PRO': 'PRO',
    'AEGIS PRO Monthly': 'PRO',
    'AEGIS PRO Monthly Subscription': 'PRO',
    'AEGIS PRO Monthly Plan': 'PRO',
    'AEGIS VIP': 'VIP',
    'AEGIS VIP Quarterly': 'VIP',
    'AEGIS VIP Quarterly Subscription': 'VIP',
    'AEGIS VIP Quarterly Plan': 'VIP',
    'AEGIS ENTERPRISE': 'ENTERPRISE',
    'AEGIS ENTERPRISE Yearly': 'ENTERPRISE',
    'AEGIS ENTERPRISE Yearly Subscription': 'ENTERPRISE',
    'AEGIS ENTERPRISE Annual': 'ENTERPRISE',
    'AEGIS ENTERPRISE Annual Plan': 'ENTERPRISE'
  },
  WEBHOOK_ENDPOINT: '/api/webhook',
  MAX_EMAILS_PER_RUN: 50,
  LOOKBACK_MINUTES: 2
};

/**
 * Get configuration from Script Properties with defaults
 */
function getConfig() {
  const props = PropertiesService.getScriptProperties();
  const config = { ...DEFAULT_CONFIG };

  // Override with Script Properties if set
  const propsList = ['WEBHOOK_URL', 'WEBHOOK_SECRET', 'GMAIL_SEARCH_QUERY', 'PRODUCT_MAPPING', 'WEBHOOK_ENDPOINT', 'MAX_EMAILS_PER_RUN', 'LOOKBACK_MINUTES'];
  propsList.forEach(key => {
    const value = props.getProperty(key);
    if (value) {
      try {
        if (key === 'PRODUCT_MAPPING') {
          config[key] = JSON.parse(value);
        } else if (key === 'MAX_EMAILS_PER_RUN' || key === 'LOOKBACK_MINUTES') {
          config[key] = parseInt(value, 10);
        } else {
          config[key] = value;
        }
      } catch (e) {
        console.warn(`Failed to parse ${key}:`, e);
      }
    }
  });

  return config;
}

/**
 * Get configuration from Script Properties with defaults
 */
function getConfig() {
  const props = PropertiesService.getScriptProperties();
  const config = { ...DEFAULT_CONFIG };

  // Override with Script Properties if set
  const propsList = ['WEBHOOK_URL', 'WEBHOOK_SECRET', 'GMAIL_SEARCH_QUERY', 'PRODUCT_MAPPING', 'WEBHOOK_ENDPOINT', 'MAX_EMAILS_PER_RUN', 'LOOKBACK_MINUTES'];
  propsList.forEach(key => {
    const value = props.getProperty(key);
    if (value) {
      try {
        if (key === 'PRODUCT_MAPPING') {
          config[key] = JSON.parse(value);
        } else if (key === 'MAX_EMAILS_PER_RUN' || key === 'LOOKBACK_MINUTES') {
          config[key] = parseInt(value, 10);
        } else {
          config[key] = value;
        }
      } catch (e) {
        console.warn(`Failed to parse ${key}:`, e);
      }
    }
  });

  return config;
}

/**
 * Initialize the script - run once to set up
 */
function setup() {
  const config = getConfig();

  // Check required configuration
  if (!config.WEBHOOK_URL) {
    throw new Error('WEBHOOK_URL not configured. Set it in Script Properties.');
  }
  if (!config.WEBHOOK_SECRET) {
    console.warn('WEBHOOK_SECRET not set. Using empty string - webhook may reject requests.');
  }

  console.log('Selar Gmail Bridge configured:', {
    webhookUrl: config.WEBHOOK_URL,
    hasSecret: !!config.WEBHOOK_SECRET,
    searchQuery: config.GMAIL_SEARCH_QUERY,
    productMappings: Object.keys(config.PRODUCT_MAPPING).length
  });

  // Test webhook connectivity
  testWebhookConnection();
}

/**
 * Test webhook connectivity
 */
function testWebhookConnection() {
  const config = getConfig();
  try {
    const response = UrlFetchApp.fetch(config.WEBHOOK_URL.replace('/api/webhook', '/api/health'), {
      method: 'GET',
      muteHttpExceptions: true
    });
    const responseCode = response.getResponseCode();
    if (responseCode === 200) {
      console.log('Webhook health check passed');
    } else {
      console.warn('Webhook health check returned:', responseCode, response.getContentText());
    }
  } catch (e) {
    console.warn('Webhook health check failed:', e.message);
  }
}

/**
 * Main function - called by time-driven trigger every minute
 * Scans Gmail for new Selar sale emails and forwards to webhook
 */
function processSelarEmails() {
  const config = getConfig();
  const startTime = Date.now();

  try {
    // Search for recent Selar emails
    const threads = searchSelarEmails(config);

    if (!threads || threads.length === 0) {
      console.log('No new Selar emails found');
      return;
    }

    console.log(`Found ${threads.length} Selar email threads to process`);

    let processed = 0;
    let successful = 0;
    let failed = 0;

    for (const thread of threads) {
      if (processed >= config.MAX_EMAILS_PER_RUN) {
        console.log(`Reached max emails per run (${config.MAX_EMAILS_PER_RUN})`);
        break;
      }

      const messages = thread.getMessages();

      for (const message of messages) {
        if (processed >= config.MAX_EMAILS_PER_RUN) break;

        try {
          const result = processEmail(message, config);
          if (result.success) {
            successful++;
          } else {
            failed++;
            console.warn('Failed to process email:', result.error);
          }
          processed++;
        } catch (e) {
          failed++;
          console.error('Error processing email:', e);
        }
      }

      // Mark thread as processed (mark as read or add label)
      thread.markRead();
      // Optionally add a label to mark as processed
      // thread.addLabel(GmailApp.getUserLabelByName('Selar-Processed') || GmailApp.createLabel('Selar-Processed'));

    }

    const duration = Date.now() - startTime;
    console.log(`Processed ${processed} emails in ${Date.now() - startTime}ms. Success: ${successful}, Failed: ${failed}`);

  } catch (e) {
    console.error('Error in processSelarEmails:', e);
  }
}

/**
 * Search for Selar emails within the lookback period
 */
function searchSelarEmails(config) {
  const lookbackMinutes = config.LOOKBACK_MINUTES || 2;
  const query = config.GMAIL_SEARCH_QUERY || DEFAULT_CONFIG.GMAIL_SEARCH_QUERY;

  // Add time constraint to search query
  const timeQuery = `newer_than:${lookbackMinutes}m`;
  const fullQuery = `${query} ${timeQuery}`;

  try {
    return GmailApp.search(fullQuery, 0, config.MAX_EMAILS_PER_RUN);
  } catch (e) {
    console.error('Error searching emails:', e);
    return [];
  }
}

/**
 * Process a single email message to extract Selar order details
 */
function processEmail(message, config) {
  try {
    const subject = message.getSubject();
    const body = message.getPlainBody() || message.getBody();
    const date = message.getDate();

    // Extract order details from email
    const extracted = extractOrderDetails(subject, body);

    if (!extracted) {
      return { success: false, error: 'Could not extract order details' };
    }

    // Validate required fields
    if (!extracted.email || !extracted.tier || !extracted.reference) {
      return { success: false, error: 'Missing required fields: email, tier, or reference' };
    }

    // Send to webhook
    const payload = {
      email: extracted.email.toLowerCase().trim(),
      tier: extracted.tier.toUpperCase(),
      product_name: extracted.productName || 'Unknown Product',
      reference: extracted.reference,
      amount: extracted.amount || 0
    };

    const webhookResult = sendToWebhook(payload, config);

    if (webhookResult.success) {
      console.log(`Successfully processed order: ${extracted.reference} for ${extracted.email}`);
      return { success: true };
    } else {
      return { success: false, error: webhookResult.error };
    }

  } catch (e) {
    console.error('Error processing email:', e);
    return { success: false, error: e.message };
  }
}

/**
 * Extract order details from email subject and body
 */
function extractOrderDetails(subject, body) {
  // Try multiple patterns to extract order details

  // Common patterns in Selar emails:
  // Subject: "New order #SELAR_123456" or "New order received" or "Payment received"
  // Body contains: "Email: buyer@email.com", "Product: AEGIS PRO", "Amount: ₦72,000", "Order ID: SELAR_123456"

  let email = '';
  let tier = '';
  let productName = '';
  let reference = '';
  let amount = 0;

  // Try to extract email
  const emailMatch = body.match(/email[:\s]+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i) ||
                     subject.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) email = emailMatch[1];

  // Try to extract reference/order ID
  const refMatch = body.match(/(?:order|reference|transaction)[\s#:]*([A-Z0-9_-]{6,})/i) ||
                   subject.match(/(?:order|reference|transaction)[\s#:]*([A-Z0-9_-]{6,})/i) ||
                   body.match(/(?:ref|order)[\s#:]*([A-Z0-9_-]{6,})/i);
  if (refMatch) reference = refMatch[1];

  // Try to extract product name and determine tier
  const productPatterns = [
    { pattern: /AEGIS\s*PRO/i, tier: 'PRO', name: 'AEGIS PRO' },
    { pattern: /AEGIS\s*VIP/i, tier: 'VIP', name: 'AEGIS VIP' },
    { pattern: /AEGIS\s*ENTERPRISE/i, tier: 'ENTERPRISE', name: 'AEGIS ENTERPRISE' },
    { pattern: /PRO\s*(?:plan|monthly|monthly\s+subscription)/i, tier: 'PRO', name: 'AEGIS PRO' },
    { pattern: /VIP\s*(?:plan|quarterly|quarterly\s+subscription)/i, tier: 'VIP', name: 'AEGIS VIP' },
    { pattern: /ENTERPRISE\s*(?:plan|yearly|yearly\s+subscription|annual)/i, tier: 'ENTERPRISE', name: 'AEGIS ENTERPRISE' }
  ];

  const fullText = (subject + ' ' + body).toUpperCase();

  for (const pattern of productPatterns) {
    if (pattern.pattern.test(fullText)) {
      if (!productName) productName = pattern.name;
      if (!tier) tier = pattern.tier;
    }
  }

  // Try to extract amount
  const amountMatch = body.match(/(?:amount|total|paid|price)[\s:]*[₦$]?\s*([\d,]+)/i) ||
                      subject.match(/(?:amount|total|paid|price)[\s:]*[₦$]?\s*([\d,]+)/i);
  if (amountMatch) {
    amount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
  }

  return {
    email,
    tier,
    productName,
    reference,
    amount
  };
}

/**
 * Send extracted order data to webhook
 */
function sendToWebhook(payload, config) {
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-webhook-secret': config.WEBHOOK_SECRET || '',
      'User-Agent': 'AEGIS-Selar-Gmail-Bridge/1.0'
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch(config.WEBHOOK_URL + (config.WEBHOOK_ENDPOINT || '/api/webhook'), options);
    const responseCode = response.getResponseCode();

    if (responseCode >= 200 && responseCode < 300) {
      return { success: true };
    } else {
      return { success: false, error: `HTTP ${responseCode}: ${response.getContentText()}` };
    }
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Setup function - run once to configure the script
 */
function setup() {
  console.log('Setting up Selar Gmail Bridge...');

  // Create label for processed emails if it doesn't exist
  try {
    const label = GmailApp.getUserLabelByName('Selar-Processed');
    if (!label) {
      GmailApp.createLabel('Selar-Processed');
      console.log('Created "Selar-Processed" label');
    }
  } catch (e) {
    console.warn('Could not create label:', e.message);
  }

  // Create time-driven trigger (every minute)
  createTimeTrigger();

  // Test webhook connection
  testWebhookConnection();

  console.log('Setup complete!');
}

/**
 * Create time-driven trigger to run every minute
 */
function createTimeTrigger() {
  // Delete existing triggers for this function
  const triggers = ScriptApp.getProjectTriggers();
  for (const trigger of triggers) {
    if (trigger.getHandlerFunction() === 'processSelarEmails') {
      ScriptApp.deleteTrigger(trigger);
    }
  }

  // Create new trigger to run every minute
  ScriptApp.newTrigger('processSelarEmails')
    .timeBased()
    .everyMinutes(1)
    .create();

  console.log('Created time-driven trigger (every 1 minute)');
}

/**
 * Test webhook connectivity
 */
function testWebhookConnection(config) {
  if (!config) config = getConfig();

  try {
    const response = UrlFetchApp.fetch(config.WEBHOOK_URL.replace('/api/webhook', '/api/health'), {
      method: 'GET',
      muteHttpExceptions: true
    });
    if (response.getResponseCode() === 200) {
      console.log('[TEST] Webhook health check passed');
    } else {
      console.warn('[TEST] Webhook health check failed:', response.getResponseCode(), response.getContentText());
    }
  } catch (e) {
    console.error('[TEST] Webhook connection test failed:', e.message);
  }
}

/**
 * Manual test function - run to test with a sample email
 */
function testProcessEmail() {
  const config = getConfig();

  // Create a test message
  const testSubject = 'New order #SELAR_123456 - AEGIS PRO Monthly';
  const testBody = `
    New order received!

    Email: buyer@example.com
    Product: AEGIS PRO Monthly
    Amount: ₦72,000
    Order ID: SELAR_123456
  `;

  // Create a mock message object
  const mockMessage = {
    getSubject: () => 'New order #SELAR_123456 - AEGIS PRO Monthly',
    getPlainBody: () => `
      New order received!

      Email: buyer@example.com
      Product: AEGIS PRO Monthly
      Amount: ₦72,000
      Order ID: SELAR_123456
    `,
    getBody: () => `
      New order received!

      Email: buyer@example.com
      Product: AEGIS PRO Monthly
      Amount: ₦72,000
      Order ID: SELAR_123456
    `,
    getDate: () => new Date(),
    markRead: () => {},
    getMessages: () => []
  };

  const result = processEmail(mockMessage, config);
  console.log('Test result:', result);
}

/**
 * Get script properties for debugging
 */
function getProperties() {
  const props = PropertiesService.getScriptProperties();
  const propsObj = {};
  props.getKeys().forEach(key => {
    propsObj[key] = props.getProperty(key);
  });
  return propsObj;
}

/**
 * Delete all triggers for this script
 */
function deleteAllTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  for (const trigger of triggers) {
    ScriptApp.deleteTrigger(trigger);
  }
  console.log('All triggers deleted');
}
/**
 * CANADA MEDICAL NOTES — GHL Integration Backend Module
 * FILE: backend/ghlModule.web.js (on the Canada Medical Notes Wix site)
 * Mirrors US Medical Notes' version — same GHL account, separate pipeline
 * and workflows. See intake.web.js for how this gets called.
 */

import { Permissions, webMethod } from 'wix-web-module';
import { fetch } from 'wix-fetch';

const GHL_STEP1_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/bKYGZ8xdjy4HKoo73FNv/webhook-trigger/oA4QDJVNZgkEFCDAim6X';
const GHL_STEP2_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/bKYGZ8xdjy4HKoo73FNv/webhook-trigger/MzaXdGyWfQBczSXaZhDB';
const GHL_PAYMENT_ATTEMPT_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/bKYGZ8xdjy4HKoo73FNv/webhook-trigger/IWoyyYL9ZhtOV72Zo9S6';

async function postToGHL(url, payload) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return { ok: res.ok, status: res.status };
  } catch (e) {
    console.error('GHL webhook error:', String(e));
    return { ok: false, error: String(e) };
  }
}

/** Fired the instant Step 1 is completed — before payment. Enables abandonment recovery. */
export const sendStep1ToGHL = webMethod(Permissions.Anyone, async (lead) => {
  return postToGHL(GHL_STEP1_WEBHOOK, {
    first_name: lead.firstName,
    last_name: lead.lastName,
    full_name: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    service: lead.serviceTitle,
    service_slug: lead.serviceSlug,
    consent_ts: lead.consentTimestamp,
    intake_id: lead.intakeId,
    tag: `ca • ${lead.serviceSlug} • step1-complete`,
    source: 'Wix Intake Form - Step 1',
    site: 'canada'
  });
});

/** Fired after successful payment. Matches the existing GHL contact by email/phone, moves pipeline stage. */
export const sendStep2ToGHL = webMethod(Permissions.Anyone, async (details) => {
  return postToGHL(GHL_STEP2_WEBHOOK, {
    email: details.email,
    phone: details.phone,
    addressed_to: details.addressedTo,
    date_from: details.dateFrom,
    date_to: details.dateTo,
    feedback: details.feedback,
    org_name: details.orgName || '',
    rush: details.rush ? 'Yes' : '',
    amount: details.amount,
    payment_ref: details.paymentRef,
    status: 'Paid – To Fulfill',
    source: 'Wix Intake Form - Step 2 Paid',
    site: 'canada'
  });
});

/** Fired when a visitor reaches checkout but doesn't complete payment (cancelled/failed) — a high-intent signal worth GHL visibility into. */
export const sendPaymentAttemptToGHL = webMethod(Permissions.Anyone, async (details) => {
  return postToGHL(GHL_PAYMENT_ATTEMPT_WEBHOOK, {
    email: details.email,
    phone: details.phone,
    service: details.service,
    addressed_to: details.addressedTo,
    date_from: details.dateFrom,
    date_to: details.dateTo,
    feedback: details.feedback,
    org_name: details.orgName || '',
    rush: details.rush ? 'Yes' : '',
    amount: details.amount,
    status: details.status,
    source: details.source || 'Wix Payment Attempt',
    site: 'canada'
  });
});
/**
 * FILE: backend/payment.web.js (on the Canada Medical Notes Wix site)
 * Identical to US Medical Notes' version, except currency is CAD.
 * Creates a Wix Pay payment for a given intake, using wix-pay-backend.
 *
 * IMPORTANT: the amount must be read from the Intake record saved on the
 * backend (via saveStep2Details), never trusted from the client directly —
 * this prevents a malicious visitor from tampering with the price.
 *
 * CHANGED (split name): userInfo now uses the Intake's firstName / lastName
 * (middle name is not sent — Wix Pay only has first/last). Falls back to
 * splitting fullName for older intakes created before the name fields were split.
 */

import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';
import wixPayBackend from 'wix-pay-backend';

const INTAKES = 'Intakes';

export const createOrderPayment = webMethod(Permissions.Anyone, async (intakeId) => {
    const item = await wixData.get(INTAKES, intakeId, { suppressAuth: true });
    if (!item) throw new Error('Intake not found for payment: ' + intakeId);
    if (!item.amountPaid) throw new Error('Intake has no amount set — call saveStep2Details first');

    const itemName = item.rushUpsell ?
        `${item.serviceTitle} (Rush)` :
        item.serviceTitle;

    const legacyParts = (item.fullName || '').trim().split(/\s+/);

    const payment = await wixPayBackend.createPayment({
        items: [{
            name: itemName,
            price: item.amountPaid
        }],
        amount: item.amountPaid,
        currency: 'CAD',
        userInfo: {
            firstName: item.firstName || legacyParts[0] || 'Customer',
            lastName: item.lastName || legacyParts.slice(1).join(' '),
            phone: item.phone,
            email: item.email
            //countryCode: 'CA'
        }
    });

    // Link this Wix payment back to the intake record so the backend event
    // handler (events.js) can find the right record once payment completes.
    item.wixPaymentId = payment.id;
    await wixData.update(INTAKES, item, { suppressAuth: true });

    return { paymentId: payment.id };
});
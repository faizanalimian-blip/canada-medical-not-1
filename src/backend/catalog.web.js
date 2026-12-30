/**
 * FILE: backend/catalog.web.js
 * Read-only lookups for the intake form dropdowns.
 */

import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';

export const getServices = webMethod(Permissions.Anyone, async () => {
  const res = await wixData.query('Services')
    .eq('isActive', true)
    .ascending('sortOrder')
    .find();
  return res.items;
});

export const getAddressedToOptions = webMethod(Permissions.Anyone, async () => {
  const res = await wixData.query('AddressedToOptions')
    .eq('isActive', true)
    .ascending('sortOrder')
    .find();
  return res.items;
});

export const getRushUpsellSetting = webMethod(Permissions.Anyone, async () => {
  const item = await wixData.get('RushUpsellSettings', 'rush-upsell');
  return item; // { label, price, enabled }
});
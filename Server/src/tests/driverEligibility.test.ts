import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DriverEligibilityService } from '../modules/drivers/services/driverEligibility.service.js';

const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
const expired = new Date(Date.now() - 24 * 60 * 60 * 1000);

function createEligibilityService(
  options: {
    expiredPuc?: boolean;
    vehicles?: boolean;
    driverStatus?: string;
    userStatus?: string;
  } = {},
) {
  let driverRoleAdded = false;
  const service = new DriverEligibilityService({
    findActiveUser: async () => ({ status: options.userStatus ?? 'ACTIVE' }),
    findDriver: async () => ({
      status: options.driverStatus ?? 'APPROVED',
      licence_expiry_date: future,
      licence_document_id: { toString: () => 'licence-document' },
    }),
    findDocument: async () => ({
      user_id: { toString: () => 'user-id' },
      type: 'LICENCE',
      status: 'APPROVED',
      expires_at: future,
    }),
    findApprovedVehicles: async () =>
      options.vehicles === false
        ? []
        : [
            {
              _id: { toString: () => 'vehicle-id' },
              ownership_type: 'OWN',
              is_active: false,
            },
          ],
    listVehicleDocuments: async () => [
      { type: 'RC', status: 'APPROVED' },
      { type: 'INSURANCE', status: 'APPROVED', expires_at: future },
      {
        type: 'PUC',
        status: 'APPROVED',
        expires_at: options.expiredPuc ? expired : future,
      },
    ],
    addDriverRole: async () => {
      driverRoleAdded = true;
      return true;
    },
  });
  return {
    service,
    wasDriverRoleAdded: () => driverRoleAdded,
  };
}

test('driver role requires an approved licence and usable approved vehicle', async () => {
  const { service, wasDriverRoleAdded } = createEligibilityService();

  assert.equal(await service.isEligible('user-id'), true);
  assert.equal(await service.addDriverRoleIfEligible('user-id'), true);
  assert.equal(wasDriverRoleAdded(), true);
});

test('expired vehicle documents prevent driver-mode eligibility', async () => {
  const { service, wasDriverRoleAdded } = createEligibilityService({
    expiredPuc: true,
  });

  assert.equal(await service.isEligible('user-id'), false);
  assert.equal(await service.addDriverRoleIfEligible('user-id'), false);
  assert.equal(wasDriverRoleAdded(), false);
});

test('driver mode requires at least one approved vehicle', async () => {
  const { service } = createEligibilityService({ vehicles: false });

  await assert.rejects(service.requireEligible('user-id'), {
    statusCode: 403,
  });
});

test('pending or rejected licence applications are not eligible', async () => {
  for (const driverStatus of ['PENDING', 'REJECTED']) {
    const { service } = createEligibilityService({ driverStatus });
    assert.equal(await service.isEligible('user-id'), false);
  }
});

test('inactive accounts cannot switch to driver mode', async () => {
  const { service } = createEligibilityService({ userStatus: 'SUSPENDED' });

  assert.equal(await service.isEligible('user-id'), false);
});

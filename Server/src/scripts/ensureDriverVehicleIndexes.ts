import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { Document } from '../modules/documents/models/document.model.js';
import { Driver } from '../modules/drivers/models/driver.model.js';
import { Vehicle } from '../modules/vehicles/models/vehicle.model.js';
import { VehicleCatalog } from '../modules/vehicles/models/vehicleCatalog.model.js';

const ensureIndexes = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    const database = mongoose.connection.db;
    if (!database) throw new Error('MongoDB connection is not available');
    const vehicleCollectionName = Vehicle.collection.collectionName;
    const vehicleCollection = await database
      .listCollections({ name: vehicleCollectionName }, { nameOnly: true })
      .toArray();
    if (vehicleCollection.length > 0) {
      const vehicleIndexes = await Vehicle.collection.indexes();
      const ownedRegistrationIndex = vehicleIndexes.find(
        (index) => index.name === 'vehicle_owned_registration_unique',
      );
      if (
        ownedRegistrationIndex?.partialFilterExpression?.ownership_type ===
          'OWN' &&
        !('submission_ready' in ownedRegistrationIndex.partialFilterExpression)
      ) {
        await Vehicle.collection.dropIndex('vehicle_owned_registration_unique');
      }
    }
    await Promise.all([
      Driver.createIndexes(),
      Document.createIndexes(),
      Vehicle.createIndexes(),
      VehicleCatalog.createIndexes(),
    ]);
    console.log('Driver and vehicle indexes ensured');
  } catch (error) {
    console.error('Unable to ensure driver and vehicle indexes:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void ensureIndexes();

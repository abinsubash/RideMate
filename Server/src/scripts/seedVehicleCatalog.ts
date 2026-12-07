import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { VehicleCatalog } from '../modules/vehicles/models/vehicleCatalog.model.js';

const vehicleCatalogData = [
  // ---------- BIKES / SCOOTERS (2 seats) ----------
  { type: 'BIKE', make: 'Honda', model: 'Activa', max_seats: 2 },
  { type: 'BIKE', make: 'Honda', model: 'Shine', max_seats: 2 },
  { type: 'BIKE', make: 'Honda', model: 'Unicorn', max_seats: 2 },
  { type: 'BIKE', make: 'Honda', model: 'Dio', max_seats: 2 },
  { type: 'BIKE', make: 'Honda', model: 'SP 125', max_seats: 2 },
  { type: 'BIKE', make: 'Hero', model: 'Splendor Plus', max_seats: 2 },
  { type: 'BIKE', make: 'Hero', model: 'HF Deluxe', max_seats: 2 },
  { type: 'BIKE', make: 'Hero', model: 'Passion Pro', max_seats: 2 },
  { type: 'BIKE', make: 'Hero', model: 'Glamour', max_seats: 2 },
  { type: 'BIKE', make: 'Hero', model: 'Xtreme 160R', max_seats: 2 },
  { type: 'BIKE', make: 'TVS', model: 'Jupiter', max_seats: 2 },
  { type: 'BIKE', make: 'TVS', model: 'Apache RTR 160', max_seats: 2 },
  { type: 'BIKE', make: 'TVS', model: 'Raider 125', max_seats: 2 },
  { type: 'BIKE', make: 'TVS', model: 'Star City Plus', max_seats: 2 },
  { type: 'BIKE', make: 'Bajaj', model: 'Pulsar 150', max_seats: 2 },
  { type: 'BIKE', make: 'Bajaj', model: 'Pulsar NS200', max_seats: 2 },
  { type: 'BIKE', make: 'Bajaj', model: 'Platina', max_seats: 2 },
  { type: 'BIKE', make: 'Bajaj', model: 'CT 110', max_seats: 2 },
  { type: 'BIKE', make: 'Suzuki', model: 'Access 125', max_seats: 2 },
  { type: 'BIKE', make: 'Suzuki', model: 'Burgman Street', max_seats: 2 },
  { type: 'BIKE', make: 'Yamaha', model: 'FZ-S', max_seats: 2 },
  { type: 'BIKE', make: 'Yamaha', model: 'R15', max_seats: 2 },
  { type: 'BIKE', make: 'Yamaha', model: 'Fascino', max_seats: 2 },
  { type: 'BIKE', make: 'Royal Enfield', model: 'Classic 350', max_seats: 2 },
  { type: 'BIKE', make: 'Royal Enfield', model: 'Hunter 350', max_seats: 2 },
  { type: 'BIKE', make: 'Royal Enfield', model: 'Bullet 350', max_seats: 2 },
  { type: 'BIKE', make: 'Royal Enfield', model: 'Meteor 350', max_seats: 2 },
  { type: 'BIKE', make: 'Ola Electric', model: 'S1 Pro', max_seats: 2 },
  { type: 'BIKE', make: 'Ather', model: '450X', max_seats: 2 },

  // ---------- AUTOS (3 seats) ----------
  { type: 'AUTO', make: 'Bajaj', model: 'RE', max_seats: 3 },
  { type: 'AUTO', make: 'Bajaj', model: 'Maxima', max_seats: 3 },
  { type: 'AUTO', make: 'Piaggio', model: 'Ape', max_seats: 3 },
  { type: 'AUTO', make: 'Piaggio', model: 'Ape Xtra', max_seats: 3 },
  { type: 'AUTO', make: 'Mahindra', model: 'Alfa', max_seats: 3 },
  { type: 'AUTO', make: 'Mahindra', model: 'Treo', max_seats: 3 },
  { type: 'AUTO', make: 'TVS', model: 'King', max_seats: 3 },

  // ---------- CARS: HATCHBACKS (5 seats) ----------
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Alto', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Alto K10', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'S-Presso', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Wagon R', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Celerio', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Swift', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Baleno', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Ignis', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Santro', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Grand i10 Nios', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'i20', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Tiago', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Altroz', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Punch', max_seats: 5 },
  { type: 'CAR', make: 'Renault', model: 'Kwid', max_seats: 5 },
  { type: 'CAR', make: 'Volkswagen', model: 'Polo', max_seats: 5 },
  { type: 'CAR', make: 'Toyota', model: 'Glanza', max_seats: 5 },

  // ---------- CARS: SEDANS (5 seats) ----------
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Dzire', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Ciaz', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Aura', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Verna', max_seats: 5 },
  { type: 'CAR', make: 'Honda', model: 'Amaze', max_seats: 5 },
  { type: 'CAR', make: 'Honda', model: 'City', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Tigor', max_seats: 5 },
  { type: 'CAR', make: 'Volkswagen', model: 'Virtus', max_seats: 5 },
  { type: 'CAR', make: 'Skoda', model: 'Slavia', max_seats: 5 },
  { type: 'CAR', make: 'Toyota', model: 'Etios', max_seats: 5 },

  // ---------- CARS: COMPACT SUVs / SUVs (5 seats) ----------
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Brezza', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Fronx', max_seats: 5 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Grand Vitara', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Venue', max_seats: 5 },
  { type: 'CAR', make: 'Hyundai', model: 'Creta', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Nexon', max_seats: 5 },
  { type: 'CAR', make: 'Tata', model: 'Harrier', max_seats: 5 },
  { type: 'CAR', make: 'Kia', model: 'Sonet', max_seats: 5 },
  { type: 'CAR', make: 'Kia', model: 'Seltos', max_seats: 5 },
  { type: 'CAR', make: 'Mahindra', model: 'XUV300', max_seats: 5 },
  { type: 'CAR', make: 'Mahindra', model: 'XUV700', max_seats: 7 },
  { type: 'CAR', make: 'Mahindra', model: 'Thar', max_seats: 4 },
  { type: 'CAR', make: 'Renault', model: 'Kiger', max_seats: 5 },
  { type: 'CAR', make: 'Nissan', model: 'Magnite', max_seats: 5 },
  { type: 'CAR', make: 'Honda', model: 'Elevate', max_seats: 5 },
  { type: 'CAR', make: 'Toyota', model: 'Urban Cruiser Hyryder', max_seats: 5 },
  { type: 'CAR', make: 'Skoda', model: 'Kushaq', max_seats: 5 },
  { type: 'CAR', make: 'Volkswagen', model: 'Taigun', max_seats: 5 },

  // ---------- CARS: 7-SEATERS / MPVs ----------
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Ertiga', max_seats: 7 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'XL6', max_seats: 6 },
  { type: 'CAR', make: 'Maruti Suzuki', model: 'Eeco', max_seats: 7 },
  { type: 'CAR', make: 'Mahindra', model: 'Scorpio N', max_seats: 7 },
  { type: 'CAR', make: 'Mahindra', model: 'Scorpio Classic', max_seats: 7 },
  { type: 'CAR', make: 'Mahindra', model: 'Bolero', max_seats: 7 },
  { type: 'CAR', make: 'Mahindra', model: 'Marazzo', max_seats: 7 },
  { type: 'CAR', make: 'Toyota', model: 'Innova Crysta', max_seats: 7 },
  { type: 'CAR', make: 'Toyota', model: 'Innova Hycross', max_seats: 7 },
  { type: 'CAR', make: 'Toyota', model: 'Fortuner', max_seats: 7 },
  { type: 'CAR', make: 'Kia', model: 'Carens', max_seats: 7 },
  { type: 'CAR', make: 'Renault', model: 'Triber', max_seats: 7 },
  { type: 'CAR', make: 'Tata', model: 'Safari', max_seats: 7 },
] as const;

const seedVehicleCatalog = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    const operations = vehicleCatalogData.map((vehicle) => ({
      updateOne: {
        filter: {
          type: vehicle.type,
          make: vehicle.make,
          model: vehicle.model,
        },
        update: {
          $setOnInsert: {
            ...vehicle,
            is_active: true,
          },
        },
        upsert: true,
        collation: { locale: 'en', strength: 2 },
      },
    }));

    const result = await VehicleCatalog.bulkWrite(operations);

    console.log('Vehicle catalog seeded successfully');
    console.log(`Total vehicles in seed data: ${vehicleCatalogData.length}`);
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Updated: ${result.modifiedCount}`);
    console.log(`Matched: ${result.matchedCount}`);
  } catch (error) {
    console.error('Vehicle catalog seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedVehicleCatalog();

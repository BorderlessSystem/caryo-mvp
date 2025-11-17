import { eq, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  passengerProfiles,
  InsertPassengerProfile,
  PassengerProfile,
  driverProfiles,
  InsertDriverProfile,
  DriverProfile,
  rides,
  InsertRide,
  Ride,
  ratings,
  InsertRating,
  Rating,
  supportTickets,
  InsertSupportTicket,
  SupportTicket,
  bannedUsers,
  InsertBannedUser,
  BannedUser,
  notifications,
  InsertNotification,
  Notification,
  subscriptionPayments,
  InsertSubscriptionPayment,
  SubscriptionPayment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= USER MANAGEMENT =============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============= PASSENGER PROFILE =============

export async function createPassengerProfile(profile: InsertPassengerProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(passengerProfiles).values(profile);
}

export async function getPassengerProfileByUserId(userId: number): Promise<PassengerProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(passengerProfiles).where(eq(passengerProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePassengerProfile(userId: number, updates: Partial<PassengerProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(passengerProfiles).set(updates).where(eq(passengerProfiles.userId, userId));
}

// ============= DRIVER PROFILE =============

export async function createDriverProfile(profile: InsertDriverProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(driverProfiles).values(profile);
}

export async function getDriverProfileByUserId(userId: number): Promise<DriverProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(driverProfiles).where(eq(driverProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateDriverProfile(userId: number, updates: Partial<DriverProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(driverProfiles).set(updates).where(eq(driverProfiles.userId, userId));
}

export async function getAvailableDrivers(latitude: string, longitude: string, paymentMethod: string, radiusKm: number = 5) {
  const db = await getDb();
  if (!db) return [];
  
  // Simple proximity search - in production, use spatial indexes
  const drivers = await db
    .select()
    .from(driverProfiles)
    .where(
      and(
        eq(driverProfiles.isAvailable, true),
        eq(driverProfiles.subscriptionStatus, "active"),
        eq(driverProfiles.paymentMethod, paymentMethod as any)
      )
    );
  
  // Filter by distance and sort by rating
  // In production, use proper geospatial queries
  return drivers
    .filter(driver => {
      if (!driver.currentLatitude || !driver.currentLongitude) return false;
      const distance = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        parseFloat(driver.currentLatitude),
        parseFloat(driver.currentLongitude)
      );
      return distance <= radiusKm;
    })
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 3);
}

// ============= RIDES =============

export async function createRide(ride: InsertRide) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(rides).values(ride);
  return result;
}

export async function getRideById(rideId: number): Promise<Ride | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(rides).where(eq(rides.id, rideId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getRideByCode(rideCode: string): Promise<Ride | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(rides).where(eq(rides.rideCode, rideCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateRide(rideId: number, updates: Partial<Ride>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(rides).set(updates).where(eq(rides.id, rideId));
}

export async function getRidesByPassengerId(passengerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rides).where(eq(rides.passengerId, passengerId)).orderBy(sql`${rides.createdAt} DESC`);
}

export async function getRidesByDriverId(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rides).where(eq(rides.driverId, driverId)).orderBy(sql`${rides.createdAt} DESC`);
}

// ============= RATINGS =============

export async function createRating(rating: InsertRating) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Validate justification requirements
  if (rating.stars === 3 && !rating.justification) {
    throw new Error("Justification is required for 3-star ratings");
  }
  if (rating.stars && rating.stars <= 2 && !rating.justification) {
    throw new Error("Justification is required for ratings below 3 stars");
  }
  
  await db.insert(ratings).values(rating);
  
  // Update driver's average rating if rating a driver
  if (rating.raterType === "passenger") {
    await updateDriverAverageRating(rating.ratedId);
  }
  
  // Auto-generate support ticket for low ratings (1-2 stars)
  if (rating.stars && rating.stars <= 2 && rating.rideId) {
    await createAutoSupportTicket({
      rideId: rating.rideId,
      reporterId: rating.raterId,
      reporterType: rating.raterType,
      description: `Auto-generated ticket for low rating (${rating.stars} stars): ${rating.justification || 'No justification provided'}`,
    });
  }
}

export async function getRatingsByRideId(rideId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(ratings).where(eq(ratings.rideId, rideId));
}

export async function updateDriverAverageRating(driverId: number) {
  const db = await getDb();
  if (!db) return;
  
  const driverRatings = await db
    .select()
    .from(ratings)
    .where(and(eq(ratings.ratedId, driverId), eq(ratings.raterType, "passenger")));
  
  if (driverRatings.length > 0) {
    const avgRating = Math.round(
      driverRatings.reduce((sum, r) => sum + r.stars, 0) / driverRatings.length
    );
    
    await db
      .update(driverProfiles)
      .set({ 
        averageRating: avgRating,
        totalRatings: driverRatings.length
      })
      .where(eq(driverProfiles.userId, driverId));
  }
}

// ============= SUPPORT TICKETS =============

export async function createSupportTicket(ticket: InsertSupportTicket) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(supportTickets).values(ticket);
  return result;
}

export async function createAutoSupportTicket(data: {
  rideId: number;
  reporterId: number;
  reporterType: "passenger" | "driver";
  description: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Generate 8-character alphanumeric code
  const ticketCode = Math.random().toString(36).substring(2, 10).toUpperCase();
  
  const ticket: InsertSupportTicket = {
    ticketCode,
    rideId: data.rideId,
    reporterId: data.reporterId,
    reporterType: data.reporterType,
    category: "low_rating_auto",
    description: data.description,
    status: "open",
  };
  
  await db.insert(supportTickets).values(ticket);
  return ticketCode;
}

export async function getSupportTicketById(ticketId: number): Promise<SupportTicket | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(supportTickets).where(eq(supportTickets.id, ticketId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSupportTicketByCode(ticketCode: string): Promise<SupportTicket | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(supportTickets).where(eq(supportTickets.ticketCode, ticketCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSupportTicket(ticketId: number, updates: Partial<SupportTicket>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(supportTickets).set(updates).where(eq(supportTickets.id, ticketId));
}

export async function getAllSupportTickets() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(supportTickets).orderBy(sql`${supportTickets.createdAt} DESC`);
}

export async function getSupportTicketsByRideId(rideId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(supportTickets).where(eq(supportTickets.rideId, rideId));
}

// ============= BANNED USERS =============

export async function banUser(ban: InsertBannedUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(bannedUsers).values(ban);
}

export async function isUserBanned(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(bannedUsers).where(eq(bannedUsers.userId, userId)).limit(1);
  return result.length > 0;
}

export async function getBannedUsers() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(bannedUsers).orderBy(sql`${bannedUsers.bannedAt} DESC`);
}

// ============= NOTIFICATIONS =============

export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(notifications).values(notification);
}

export async function getNotificationsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(sql`${notifications.createdAt} DESC`);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(notifications).set({ read: true }).where(eq(notifications.id, notificationId));
}

// ============= SUBSCRIPTION PAYMENTS =============

export async function createSubscriptionPayment(payment: InsertSubscriptionPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(subscriptionPayments).values(payment);
  
  // Update driver subscription status
  await db
    .update(driverProfiles)
    .set({
      subscriptionStatus: "active",
      subscriptionPaidAt: payment.paidAt,
      subscriptionExpiresAt: payment.validUntil
    })
    .where(eq(driverProfiles.userId, payment.driverId));
}

export async function getSubscriptionPaymentsByDriverId(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(subscriptionPayments).where(eq(subscriptionPayments.driverId, driverId)).orderBy(sql`${subscriptionPayments.paidAt} DESC`);
}

export async function checkExpiredSubscriptions() {
  const db = await getDb();
  if (!db) return;
  
  const now = new Date();
  await db
    .update(driverProfiles)
    .set({ subscriptionStatus: "expired" })
    .where(
      and(
        eq(driverProfiles.subscriptionStatus, "active"),
        sql`${driverProfiles.subscriptionExpiresAt} < ${now}`
      )
    );
}

// ============= UTILITY FUNCTIONS =============

export function generateRideCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'TKT-';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function calculatePrice(distanceMeters: number): number {
  const distanceKm = distanceMeters / 1000;
  
  if (distanceKm <= 3) {
    return 1500; // R$ 15.00 in cents
  }
  
  const extraMeters = distanceMeters - 3000;
  const extraSegments = Math.ceil(extraMeters / 100);
  const extraCost = extraSegments * 80; // R$ 0.80 per 100m in cents
  
  return 1500 + extraCost;
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// ============= GEOGRAPHIC MATCHING =============

export async function acceptRideByCode(rideCode: string, driverId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Find the ride
  const ride = await getRideByCode(rideCode);
  if (!ride) {
    throw new Error("Ride not found");
  }

  if (ride.status !== 'pending') {
    throw new Error("Ride is no longer available");
  }

  // Update ride with driver and status
  await db.update(rides)
    .set({
      driverId: driverId,
      status: 'accepted',
      acceptedAt: new Date(),
    })
    .where(eq(rides.rideCode, rideCode));

  return await getRideByCode(rideCode);
}

export async function getAvailableRidesNearLocation(
  latitude: number,
  longitude: number,
  radiusKm: number
) {
  const db = await getDb();
  if (!db) return [];

  // Get all pending rides
  const pendingRides = await db.select().from(rides).where(eq(rides.status, 'pending'));

  // Filter by distance
  const nearbyRides = pendingRides.filter(ride => {
    const rideLat = parseFloat(ride.originLatitude);
    const rideLng = parseFloat(ride.originLongitude);
    
    const distance = calculateDistance(latitude, longitude, rideLat, rideLng);
    return distance <= radiusKm;
  });

  return nearbyRides;
}

// ============= REAL-TIME TRACKING =============

export async function updateRideLocation(
  rideCode: string,
  latitude: string,
  longitude: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(rides)
    .set({
      currentDriverLatitude: latitude,
      currentDriverLongitude: longitude,
      lastLocationUpdate: new Date(),
    })
    .where(eq(rides.rideCode, rideCode));

  return await getRideByCode(rideCode);
}

export async function getRideLocation(rideCode: string) {
  const ride = await getRideByCode(rideCode);
  if (!ride) return null;

  return {
    rideCode: ride.rideCode,
    status: ride.status,
    currentDriverLatitude: ride.currentDriverLatitude,
    currentDriverLongitude: ride.currentDriverLongitude,
    lastLocationUpdate: ride.lastLocationUpdate,
    originLatitude: ride.originLatitude,
    originLongitude: ride.originLongitude,
    destinationLatitude: ride.destinationLatitude,
    destinationLongitude: ride.destinationLongitude,
  };
}


export async function getRatingsByDriverId(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(ratings)
    .where(eq(ratings.ratedId, driverId))
    .orderBy(sql`${ratings.createdAt} DESC`);
}

export async function getRatingsByPassengerId(passengerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(ratings)
    .where(eq(ratings.ratedId, passengerId))
    .orderBy(sql`${ratings.createdAt} DESC`);
}

export async function getDriverRatingStats(driverId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const allRatings = await db.select().from(ratings)
    .where(eq(ratings.ratedId, driverId));
  
  if (allRatings.length === 0) return null;
  
  const totalRatings = allRatings.length;
  const averageStars = allRatings.reduce((sum, r) => sum + r.stars, 0) / totalRatings;
  
  // Calculate category averages
  const avgPunctuality = allRatings.filter(r => r.punctualityRating).reduce((sum, r) => sum + (r.punctualityRating || 0), 0) / allRatings.filter(r => r.punctualityRating).length || 0;
  const avgDriving = allRatings.filter(r => r.drivingRating).reduce((sum, r) => sum + (r.drivingRating || 0), 0) / allRatings.filter(r => r.drivingRating).length || 0;
  const avgVehicle = allRatings.filter(r => r.vehicleRating).reduce((sum, r) => sum + (r.vehicleRating || 0), 0) / allRatings.filter(r => r.vehicleRating).length || 0;
  const avgPoliteness = allRatings.filter(r => r.politenessRating).reduce((sum, r) => sum + (r.politenessRating || 0), 0) / allRatings.filter(r => r.politenessRating).length || 0;
  const avgPayment = allRatings.filter(r => r.paymentRating).reduce((sum, r) => sum + (r.paymentRating || 0), 0) / allRatings.filter(r => r.paymentRating).length || 0;
  
  return {
    totalRatings,
    averageStars: parseFloat(averageStars.toFixed(2)),
    avgPunctuality: parseFloat(avgPunctuality.toFixed(2)),
    avgDriving: parseFloat(avgDriving.toFixed(2)),
    avgVehicle: parseFloat(avgVehicle.toFixed(2)),
    avgPoliteness: parseFloat(avgPoliteness.toFixed(2)),
    avgPayment: parseFloat(avgPayment.toFixed(2)),
  };
}

export async function getPassengerRatingStats(passengerId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const allRatings = await db.select().from(ratings)
    .where(eq(ratings.ratedId, passengerId));
  
  if (allRatings.length === 0) return null;
  
  const totalRatings = allRatings.length;
  const averageStars = allRatings.reduce((sum, r) => sum + r.stars, 0) / totalRatings;
  
  // Calculate category averages
  const avgPunctuality = allRatings.filter(r => r.punctualityRating).reduce((sum, r) => sum + (r.punctualityRating || 0), 0) / allRatings.filter(r => r.punctualityRating).length || 0;
  const avgBehavior = allRatings.filter(r => r.behaviorRating).reduce((sum, r) => sum + (r.behaviorRating || 0), 0) / allRatings.filter(r => r.behaviorRating).length || 0;
  const avgHygiene = allRatings.filter(r => r.hygieneRating).reduce((sum, r) => sum + (r.hygieneRating || 0), 0) / allRatings.filter(r => r.hygieneRating).length || 0;
  const avgPayment = allRatings.filter(r => r.paymentRating).reduce((sum, r) => sum + (r.paymentRating || 0), 0) / allRatings.filter(r => r.paymentRating).length || 0;
  
  return {
    totalRatings,
    averageStars: parseFloat(averageStars.toFixed(2)),
    avgPunctuality: parseFloat(avgPunctuality.toFixed(2)),
    avgBehavior: parseFloat(avgBehavior.toFixed(2)),
    avgHygiene: parseFloat(avgHygiene.toFixed(2)),
    avgPayment: parseFloat(avgPayment.toFixed(2)),
  };
}

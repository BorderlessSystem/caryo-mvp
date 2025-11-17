import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "driver", "passenger"]).default("passenger").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Passenger profiles - extended information for passengers
 */
export const passengerProfiles = mysqlTable("passenger_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  paymentMethod: mysqlEnum("payment_method", ["pix", "cash", "card"]).notNull(),
  termsAccepted: boolean("terms_accepted").default(false).notNull(),
  termsAcceptedAt: timestamp("terms_accepted_at"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PassengerProfile = typeof passengerProfiles.$inferSelect;
export type InsertPassengerProfile = typeof passengerProfiles.$inferInsert;

/**
 * Driver profiles - extended information for drivers
 */
export const driverProfiles = mysqlTable("driver_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  cnh: varchar("cnh", { length: 20 }).notNull().unique(),
  carBrand: varchar("car_brand", { length: 100 }),
  carModel: varchar("car_model", { length: 100 }),
  carPlate: varchar("car_plate", { length: 10 }),
  carColor: varchar("car_color", { length: 50 }),
  carYear: int("car_year"),
  paymentMethod: mysqlEnum("payment_method", ["pix", "cash", "card"]).notNull(),
  documentUrl: text("document_url"), // S3 URL for uploaded documents
  termsAccepted: boolean("terms_accepted").default(false).notNull(),
  termsAcceptedAt: timestamp("terms_accepted_at"),
  subscriptionStatus: mysqlEnum("subscription_status", ["active", "inactive", "expired"]).default("inactive").notNull(),
  subscriptionPaidAt: timestamp("subscription_paid_at"),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  isAvailable: boolean("is_available").default(false).notNull(),
  currentLatitude: varchar("current_latitude", { length: 50 }),
  currentLongitude: varchar("current_longitude", { length: 50 }),
  averageRating: int("average_rating").default(5), // 1-5 stars, stored as integer
  totalRatings: int("total_ratings").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DriverProfile = typeof driverProfiles.$inferSelect;
export type InsertDriverProfile = typeof driverProfiles.$inferInsert;

/**
 * Rides - main table for tracking all rides
 */
export const rides = mysqlTable("rides", {
  id: int("id").autoincrement().primaryKey(),
  rideCode: varchar("ride_code", { length: 8 }).notNull().unique(), // 8-character alphanumeric code
  passengerId: int("passenger_id").notNull(),
  driverId: int("driver_id").notNull(),
  originAddress: text("origin_address").notNull(),
  originLatitude: varchar("origin_latitude", { length: 50 }).notNull(),
  originLongitude: varchar("origin_longitude", { length: 50 }).notNull(),
  destinationAddress: text("destination_address").notNull(),
  destinationLatitude: varchar("destination_latitude", { length: 50 }).notNull(),
  destinationLongitude: varchar("destination_longitude", { length: 50 }).notNull(),
  distanceKm: int("distance_km").notNull(), // Distance in meters (stored as integer)
  priceAmount: int("price_amount").notNull(), // Price in cents (R$ 15.00 = 1500)
  status: mysqlEnum("status", ["pending", "accepted", "in_progress", "completed", "cancelled"]).default("pending").notNull(),
  paymentConfirmedByPassenger: boolean("payment_confirmed_by_passenger").default(false).notNull(),
  paymentConfirmedByDriver: boolean("payment_confirmed_by_driver").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  acceptedAt: timestamp("accepted_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  cancelledAt: timestamp("cancelled_at"),
  currentDriverLatitude: varchar("current_driver_latitude", { length: 50 }),
  currentDriverLongitude: varchar("current_driver_longitude", { length: 50 }),
  lastLocationUpdate: timestamp("last_location_update"),
});

export type Ride = typeof rides.$inferSelect;
export type InsertRide = typeof rides.$inferInsert;

/**
 * Ratings - mutual ratings between passengers and drivers
 */
export const ratings = mysqlTable("ratings", {
  id: int("id").autoincrement().primaryKey(),
  rideId: int("ride_id").notNull(),
  raterId: int("rater_id").notNull(), // User ID of who is rating
  ratedId: int("rated_id").notNull(), // User ID of who is being rated
  raterType: mysqlEnum("rater_type", ["passenger", "driver"]).notNull(),
  stars: int("stars").notNull(), // 1-5
  justification: text("justification"),
  // Category ratings (1-5 each)
  punctualityRating: int("punctuality_rating"),
  behaviorRating: int("behavior_rating"), // For passengers
  hygieneRating: int("hygiene_rating"), // For passengers
  drivingRating: int("driving_rating"), // For drivers
  vehicleRating: int("vehicle_rating"), // For drivers
  politenessRating: int("politeness_rating"), // For drivers (educação)
  paymentRating: int("payment_rating"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Rating = typeof ratings.$inferSelect;
export type InsertRating = typeof ratings.$inferInsert;

/**
 * Support tickets - for handling disputes and issues
 */
export const supportTickets = mysqlTable("support_tickets", {
  id: int("id").autoincrement().primaryKey(),
  ticketCode: varchar("ticket_code", { length: 12 }).notNull().unique(),
  rideId: int("ride_id").notNull(),
  reporterId: int("reporter_id").notNull(), // User ID who opened the ticket
  reporterType: mysqlEnum("reporter_type", ["passenger", "driver"]).notNull(),
  category: mysqlEnum("category", ["payment_dispute", "misconduct", "low_rating_auto", "other"]).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["open", "in_analysis", "resolved", "banned", "forwarded_authorities"]).default("open").notNull(),
  proofUrls: text("proof_urls"), // JSON array of S3 URLs for uploaded proofs
  receiptUrl: text("receipt_url"), // S3 URL for payment receipt
  receiptValidated: boolean("receipt_validated").default(false),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;

/**
 * Banned users - track banned users and reasons
 */
export const bannedUsers = mysqlTable("banned_users", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  ticketId: int("ticket_id"),
  reason: text("reason").notNull(),
  bannedAt: timestamp("banned_at").defaultNow().notNull(),
  permanentBan: boolean("permanent_ban").default(true).notNull(),
});

export type BannedUser = typeof bannedUsers.$inferSelect;
export type InsertBannedUser = typeof bannedUsers.$inferInsert;

/**
 * Notifications - track all notifications sent
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  type: mysqlEnum("type", [
    "account_verification",
    "ride_available",
    "ride_accepted",
    "ride_started",
    "ride_completed",
    "rating_pending",
    "receipt_request",
    "ban_notice",
    "subscription_expiring",
    "subscription_expired"
  ]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  relatedRideId: int("related_ride_id"),
  relatedTicketId: int("related_ticket_id"),
  pushSent: boolean("push_sent").default(false),
  emailSent: boolean("email_sent").default(false),
  read: boolean("read").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Subscription payments - track driver subscription payments
 */
export const subscriptionPayments = mysqlTable("subscription_payments", {
  id: int("id").autoincrement().primaryKey(),
  driverId: int("driver_id").notNull(),
  amount: int("amount").notNull(), // Amount in cents (R$ 200.00 = 20000)
  paidAt: timestamp("paid_at").defaultNow().notNull(),
  validUntil: timestamp("valid_until").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }),
  referenceCode: varchar("reference_code", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SubscriptionPayment = typeof subscriptionPayments.$inferSelect;
export type InsertSubscriptionPayment = typeof subscriptionPayments.$inferInsert;

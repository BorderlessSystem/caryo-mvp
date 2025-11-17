import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { users, driverProfiles, rides as ridesTable, supportTickets as supportTicketsTable } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { storagePut } from "./storage";

// Helper to check if user is admin
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============= PASSENGER ROUTES =============
  passenger: router({
    // Create passenger profile
    createProfile: protectedProcedure
      .input(z.object({
        cpf: z.string().min(11).max(14),
        phone: z.string().min(10).max(20),
        paymentMethod: z.enum(["pix", "cash", "card"]),
        termsAccepted: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if profile already exists
        const existing = await db.getPassengerProfileByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Profile already exists' });
        }

        await db.createPassengerProfile({
          userId: ctx.user.id,
          cpf: input.cpf,
          phone: input.phone,
          paymentMethod: input.paymentMethod,
          termsAccepted: input.termsAccepted,
          termsAcceptedAt: input.termsAccepted ? new Date() : undefined,
        });

        // Update user role
        const database = await db.getDb();
        if (database) {
          await database.update(users).set({ role: 'passenger' }).where(eq(users.id, ctx.user.id));
        }

        return { success: true };
      }),

    // Get passenger profile
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPassengerProfileByUserId(ctx.user.id);
      return profile;
    }),

    // Update passenger profile
    updateProfile: protectedProcedure
      .input(z.object({
        phone: z.string().optional(),
        paymentMethod: z.enum(["pix", "cash", "card"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updatePassengerProfile(ctx.user.id, input);
        return { success: true };
      }),

    // Get ride history
    getRideHistory: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPassengerProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Profile not found' });
      }
      
      const rides = await db.getRidesByPassengerId(ctx.user.id);
      return rides;
    }),
  }),

  // ============= DRIVER ROUTES =============
  driver: router({
    // Create driver profile
    createProfile: protectedProcedure
      .input(z.object({
        cpf: z.string().min(11).max(14),
        phone: z.string().min(10).max(20),
        cnh: z.string().min(5).max(20),
        carBrand: z.string().optional(),
        carModel: z.string().optional(),
        carPlate: z.string().optional(),
        carColor: z.string().optional(),
        carYear: z.number().optional(),
        paymentMethod: z.enum(["pix", "cash", "card"]),
        termsAccepted: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if profile already exists
        const existing = await db.getDriverProfileByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Profile already exists' });
        }

        await db.createDriverProfile({
          userId: ctx.user.id,
          cpf: input.cpf,
          phone: input.phone,
          cnh: input.cnh,
          carBrand: input.carBrand,
          carModel: input.carModel,
          carPlate: input.carPlate,
          carColor: input.carColor,
          carYear: input.carYear,
          paymentMethod: input.paymentMethod,
          termsAccepted: input.termsAccepted,
          termsAcceptedAt: input.termsAccepted ? new Date() : undefined,
          subscriptionStatus: 'inactive',
        });

        // Update user role
        const database = await db.getDb();
        if (database) {
          await database.update(users).set({ role: 'driver' }).where(eq(users.id, ctx.user.id));
        }

        return { success: true };
      }),

    // Upload documents
    uploadDocument: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const fileKey = `driver-docs/${ctx.user.id}/${Date.now()}-${input.fileName}`;
        
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        await db.updateDriverProfile(ctx.user.id, {
          documentUrl: url,
        });

        return { success: true, url };
      }),

    // Get driver profile
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getDriverProfileByUserId(ctx.user.id);
      return profile;
    }),

    // Update driver profile
    updateProfile: protectedProcedure
      .input(z.object({
        phone: z.string().optional(),
        carBrand: z.string().optional(),
        carModel: z.string().optional(),
        carPlate: z.string().optional(),
        carColor: z.string().optional(),
        carYear: z.number().optional(),
        paymentMethod: z.enum(["pix", "cash", "card"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateDriverProfile(ctx.user.id, input);
        return { success: true };
      }),

    // Update location
    updateLocation: protectedProcedure
      .input(z.object({
        latitude: z.string(),
        longitude: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateDriverProfile(ctx.user.id, {
          currentLatitude: input.latitude,
          currentLongitude: input.longitude,
        });
        return { success: true };
      }),

    // Toggle availability
    toggleAvailability: protectedProcedure
      .input(z.object({
        isAvailable: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getDriverProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Profile not found' });
        }

        // Check subscription status
        if (input.isAvailable && profile.subscriptionStatus !== 'active') {
          throw new TRPCError({ 
            code: 'FORBIDDEN', 
            message: 'Active subscription required to accept rides' 
          });
        }

        await db.updateDriverProfile(ctx.user.id, {
          isAvailable: input.isAvailable,
        });
        return { success: true };
      }),

    // Get ride history
    getRideHistory: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getDriverProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Profile not found' });
      }
      
      const rides = await db.getRidesByDriverId(ctx.user.id);
      return rides;
    }),

    // Register subscription payment
    registerSubscription: protectedProcedure
      .input(z.object({
        paymentMethod: z.string(),
        referenceCode: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const now = new Date();
        const validUntil = new Date(now);
        validUntil.setMonth(validUntil.getMonth() + 1);

        await db.createSubscriptionPayment({
          driverId: ctx.user.id,
          amount: 20000, // R$ 200.00 in cents
          paidAt: now,
          validUntil: validUntil,
          paymentMethod: input.paymentMethod,
          referenceCode: input.referenceCode,
        });

        return { success: true, validUntil };
      }),

    // Get subscription history
    getSubscriptionHistory: protectedProcedure.query(async ({ ctx }) => {
      const payments = await db.getSubscriptionPaymentsByDriverId(ctx.user.id);
      return payments;
    }),
  }),

  // ============= RIDE ROUTES =============
  ride: router({
    // Request a ride (passenger)
    requestRide: protectedProcedure
      .input(z.object({
        originAddress: z.string(),
        originLatitude: z.string(),
        originLongitude: z.string(),
        destinationAddress: z.string(),
        destinationLatitude: z.string(),
        destinationLongitude: z.string(),
        distanceMeters: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getPassengerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Passenger profile not found' });
        }

        // Find available drivers
        const availableDrivers = await db.getAvailableDrivers(
          input.originLatitude,
          input.originLongitude,
          profile.paymentMethod,
          5
        );

        if (availableDrivers.length === 0) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'No available drivers found in your area' 
          });
        }

        const price = db.calculatePrice(input.distanceMeters);

        return {
          availableDrivers: availableDrivers.map(d => ({
            userId: d.userId,
            carBrand: d.carBrand,
            carModel: d.carModel,
            carColor: d.carColor,
            carPlate: d.carPlate,
            averageRating: d.averageRating,
            totalRatings: d.totalRatings,
          })),
          estimatedPrice: price,
        };
      }),

    // Create ride with selected driver
    createRide: protectedProcedure
      .input(z.object({
        driverId: z.number(),
        originAddress: z.string(),
        originLatitude: z.string(),
        originLongitude: z.string(),
        destinationAddress: z.string(),
        destinationLatitude: z.string(),
        destinationLongitude: z.string(),
        distanceMeters: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const rideCode = db.generateRideCode();
        const price = db.calculatePrice(input.distanceMeters);

        await db.createRide({
          rideCode,
          passengerId: ctx.user.id,
          driverId: input.driverId,
          originAddress: input.originAddress,
          originLatitude: input.originLatitude,
          originLongitude: input.originLongitude,
          destinationAddress: input.destinationAddress,
          destinationLatitude: input.destinationLatitude,
          destinationLongitude: input.destinationLongitude,
          distanceKm: input.distanceMeters,
          priceAmount: price,
          status: 'pending',
        });

        // Create notification for driver
        await db.createNotification({
          userId: input.driverId,
          type: 'ride_available',
          title: 'Nova corrida disponível',
          message: `Nova solicitação de corrida. Código: ${rideCode}`,
        });

        return { success: true, rideCode, price };
      }),

    // Get available rides near driver (NEW)
    getAvailableRides: protectedProcedure
      .input(z.object({
        latitude: z.number(),
        longitude: z.number(),
        radiusKm: z.number().default(5),
      }))
      .query(async ({ ctx, input }) => {
        const profile = await db.getDriverProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Complete your profile first' });
        }

        if (profile.subscriptionStatus !== 'active') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Active subscription required' });
        }

        const rides = await db.getAvailableRidesNearLocation(
          input.latitude,
          input.longitude,
          input.radiusKm
        );

        return rides;
      }),

    // Accept ride (driver)
    acceptRide: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getDriverProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Complete your profile first' });
        }

        if (profile.subscriptionStatus !== 'active') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Active subscription required' });
        }

        const ride = await db.acceptRideByCode(input.rideCode, ctx.user.id);
        
        // Notify passenger
        await db.createNotification({
          userId: ride!.passengerId,
          type: 'ride_accepted',
          title: 'Corrida aceita',
          message: `Seu motorista aceitou a corrida. Código: ${input.rideCode}`,
          relatedRideId: ride!.id,
        });

        return ride;
      }),

    // Legacy accept ride endpoint (keep for compatibility)
    acceptRideLegacy: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.driverId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        if (ride.status !== 'pending') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Ride already accepted or completed' });
        }

        await db.updateRide(ride.id, {
          status: 'accepted',
          acceptedAt: new Date(),
        });

        // Notify passenger
        await db.createNotification({
          userId: ride.passengerId,
          type: 'ride_accepted',
          title: 'Corrida aceita',
          message: `Seu motorista aceitou a corrida. Código: ${input.rideCode}`,
          relatedRideId: ride.id,
        });

        return { success: true };
      }),

    // Start ride (driver)
    startRide: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.driverId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        await db.updateRide(ride.id, {
          status: 'in_progress',
          startedAt: new Date(),
        });

        // Notify passenger
        await db.createNotification({
          userId: ride.passengerId,
          type: 'ride_started',
          title: 'Corrida iniciada',
          message: 'Sua corrida foi iniciada',
          relatedRideId: ride.id,
        });

        return { success: true };
      }),

    // Complete ride (driver)
    completeRide: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.driverId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        await db.updateRide(ride.id, {
          status: 'completed',
          completedAt: new Date(),
        });

        // Notify both parties to rate
        await db.createNotification({
          userId: ride.passengerId,
          type: 'rating_pending',
          title: 'Avalie sua corrida',
          message: 'Por favor, avalie sua experiência',
          relatedRideId: ride.id,
        });

        await db.createNotification({
          userId: ride.driverId,
          type: 'rating_pending',
          title: 'Avalie sua corrida',
          message: 'Por favor, avalie sua experiência',
          relatedRideId: ride.id,
        });

        return { success: true };
      }),

    // Confirm payment (passenger)
    confirmPayment: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.passengerId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        await db.updateRide(ride.id, {
          paymentConfirmedByPassenger: true,
        });

        return { success: true };
      }),

    // Confirm receipt (driver)
    confirmReceipt: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.driverId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        await db.updateRide(ride.id, {
          paymentConfirmedByDriver: true,
        });

        return { success: true };
      }),

    // Update ride location (driver)
    updateLocation: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
        latitude: z.string(),
        longitude: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        if (ride.driverId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        if (ride.status !== 'accepted' && ride.status !== 'in_progress') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Ride is not active' });
        }

        const updatedRide = await db.updateRideLocation(
          input.rideCode,
          input.latitude,
          input.longitude
        );

        return { success: true, ride: updatedRide };
      }),

    // Get ride location (passenger or driver)
    getLocation: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        // Check authorization
        if (ride.passengerId !== ctx.user.id && ride.driverId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        return await db.getRideLocation(input.rideCode);
      }),

    // Get ride details
    getRide: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        // Check authorization
        if (ride.passengerId !== ctx.user.id && ride.driverId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        return ride;
      }),
  }),

  // ============= RATING ROUTES =============
  rating: router({
    // Submit rating
    submitRating: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
        stars: z.number().min(1).max(5),
        justification: z.string().optional(),
        punctualityRating: z.number().min(1).max(5).optional(),
        behaviorRating: z.number().min(1).max(5).optional(),
        hygieneRating: z.number().min(1).max(5).optional(),
        drivingRating: z.number().min(1).max(5).optional(),
        vehicleRating: z.number().min(1).max(5).optional(),
        politenessRating: z.number().min(1).max(5).optional(),
        paymentRating: z.number().min(1).max(5).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        // Determine rater type and rated user
        let raterType: 'passenger' | 'driver';
        let ratedId: number;

        if (ride.passengerId === ctx.user.id) {
          raterType = 'passenger';
          ratedId = ride.driverId;
        } else if (ride.driverId === ctx.user.id) {
          raterType = 'driver';
          ratedId = ride.passengerId;
        } else {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        // Validate justification for low ratings
        if (input.stars < 3 && !input.justification) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Justification required for ratings below 3 stars' 
          });
        }

        await db.createRating({
          rideId: ride.id,
          raterId: ctx.user.id,
          ratedId,
          raterType,
          stars: input.stars,
          justification: input.justification,
          punctualityRating: input.punctualityRating,
          behaviorRating: input.behaviorRating,
          hygieneRating: input.hygieneRating,
          drivingRating: input.drivingRating,
          vehicleRating: input.vehicleRating,
          politenessRating: input.politenessRating,
          paymentRating: input.paymentRating,
        });

        // Auto-create support ticket for low ratings
        if (input.stars < 3) {
          const ticketCode = db.generateTicketCode();
          await db.createSupportTicket({
            ticketCode,
            rideId: ride.id,
            reporterId: ctx.user.id,
            reporterType: raterType,
            category: 'low_rating_auto',
            description: `Avaliação baixa (${input.stars} estrelas): ${input.justification}`,
            status: 'open',
          });
        }

        return { success: true };
      }),

    // Get ratings for a ride
    getRideRatings: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        const ratings = await db.getRatingsByRideId(ride.id);
        return ratings;
      }),

    // Get driver rating stats
    getDriverStats: publicProcedure
      .input(z.object({
        driverId: z.number(),
      }))
      .query(async ({ input }) => {
        const stats = await db.getDriverRatingStats(input.driverId);
        const ratings = await db.getRatingsByDriverId(input.driverId);
        return { stats, ratings };
      }),

    // Get passenger rating stats
    getPassengerStats: publicProcedure
      .input(z.object({
        passengerId: z.number(),
      }))
      .query(async ({ input }) => {
        const stats = await db.getPassengerRatingStats(input.passengerId);
        const ratings = await db.getRatingsByPassengerId(input.passengerId);
        return { stats, ratings };
      }),
  }),

  // ============= SUPPORT ROUTES =============
  support: router({
    // Create support ticket
    createTicket: protectedProcedure
      .input(z.object({
        rideCode: z.string(),
        category: z.enum(['payment_dispute', 'misconduct', 'other']),
        description: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ride = await db.getRideByCode(input.rideCode);
        if (!ride) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ride not found' });
        }

        // Determine reporter type
        let reporterType: 'passenger' | 'driver';
        if (ride.passengerId === ctx.user.id) {
          reporterType = 'passenger';
        } else if (ride.driverId === ctx.user.id) {
          reporterType = 'driver';
        } else {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        const ticketCode = db.generateTicketCode();
        await db.createSupportTicket({
          ticketCode,
          rideId: ride.id,
          reporterId: ctx.user.id,
          reporterType,
          category: input.category,
          description: input.description,
          status: 'open',
        });

        return { success: true, ticketCode };
      }),

    // Upload proof
    uploadProof: protectedProcedure
      .input(z.object({
        ticketCode: z.string(),
        fileName: z.string(),
        fileData: z.string(), // base64
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ticket = await db.getSupportTicketByCode(input.ticketCode);
        if (!ticket) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ticket not found' });
        }

        if (ticket.reporterId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        const buffer = Buffer.from(input.fileData, 'base64');
        const fileKey = `support-proofs/${ticket.id}/${Date.now()}-${input.fileName}`;
        
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        // Add URL to proof URLs
        const currentProofs = ticket.proofUrls ? JSON.parse(ticket.proofUrls) : [];
        currentProofs.push(url);
        
        await db.updateSupportTicket(ticket.id, {
          proofUrls: JSON.stringify(currentProofs),
        });

        return { success: true, url };
      }),

    // Get user's tickets
    getMyTickets: protectedProcedure.query(async ({ ctx }) => {
      const allTickets = await db.getAllSupportTickets();
      return allTickets.filter(t => t.reporterId === ctx.user.id);
    }),

    // Get ticket details
    getTicket: protectedProcedure
      .input(z.object({
        ticketCode: z.string(),
      }))
      .query(async ({ ctx, input }) => {
        const ticket = await db.getSupportTicketByCode(input.ticketCode);
        if (!ticket) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ticket not found' });
        }

        if (ticket.reporterId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        return ticket;
      }),
  }),

  // ============= ADMIN ROUTES =============
  admin: router({
    // Get all support tickets
    getAllTickets: adminProcedure.query(async () => {
      return await db.getAllSupportTickets();
    }),

    // Update ticket status
    updateTicketStatus: adminProcedure
      .input(z.object({
        ticketCode: z.string(),
        status: z.enum(['open', 'in_analysis', 'resolved', 'banned', 'forwarded_authorities']),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const ticket = await db.getSupportTicketByCode(input.ticketCode);
        if (!ticket) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Ticket not found' });
        }

        await db.updateSupportTicket(ticket.id, {
          status: input.status,
          adminNotes: input.adminNotes,
          resolvedAt: input.status === 'resolved' ? new Date() : undefined,
        });

        // If banning user, create ban record
        if (input.status === 'banned') {
          const ride = await db.getRideById(ticket.rideId);
          if (ride) {
            const userToBan = ticket.reporterType === 'passenger' ? ride.driverId : ride.passengerId;
            await db.banUser({
              userId: userToBan,
              ticketId: ticket.id,
              reason: input.adminNotes || 'Banido por decisão administrativa',
              permanentBan: true,
            });

            // Notify banned user
            await db.createNotification({
              userId: userToBan,
              type: 'ban_notice',
              title: 'Conta banida',
              message: 'Sua conta foi banida. Entre em contato com o suporte para mais informações.',
              relatedTicketId: ticket.id,
            });
          }
        }

        return { success: true };
      }),

    // Get all banned users
    getBannedUsers: adminProcedure.query(async () => {
      return await db.getBannedUsers();
    }),

    // Search rides
    searchRides: adminProcedure
      .input(z.object({
        rideCode: z.string().optional(),
        passengerId: z.number().optional(),
        driverId: z.number().optional(),
      }))
      .query(async ({ input }) => {
        if (input.rideCode) {
          const ride = await db.getRideByCode(input.rideCode);
          return ride ? [ride] : [];
        }
        if (input.passengerId) {
          return await db.getRidesByPassengerId(input.passengerId);
        }
        if (input.driverId) {
          return await db.getRidesByDriverId(input.driverId);
        }
        return [];
      }),

    // Get statistics
    getStatistics: adminProcedure.query(async () => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      }

      // Get active subscriptions count
      const activeDrivers = await database
        .select()
        .from(driverProfiles)
        .where(eq(driverProfiles.subscriptionStatus, 'active'));

      // Get total rides
      const allRides = await database.select().from(ridesTable);

      // Get open tickets
      const openTickets = await database
        .select()
        .from(supportTicketsTable)
        .where(eq(supportTicketsTable.status, 'open'));

      // Get banned users count
      const bannedUsersList = await db.getBannedUsers();

      return {
        activeSubscriptions: activeDrivers.length,
        totalRides: allRides.length,
        openTickets: openTickets.length,
        bannedUsers: bannedUsersList.length,
        monthlyRevenue: activeDrivers.length * 200,
      };
    }),
  }),

  // ============= NOTIFICATION ROUTES =============
  notification: router({
    // Get user notifications
    getMyNotifications: protectedProcedure.query(async ({ ctx }) => {
      return await db.getNotificationsByUserId(ctx.user.id);
    }),

    // Mark notification as read
    markAsRead: protectedProcedure
      .input(z.object({
        notificationId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.markNotificationAsRead(input.notificationId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

import {
  users,
  seats,
  bookings,
  feedback,
  sensorData,
  activityLog,
  type User,
  type UpsertUser,
  type Seat,
  type InsertSeat,
  type Booking,
  type InsertBooking,
  type Feedback,
  type InsertFeedback,
  type SensorData,
  type InsertSensorData,
  type ActivityLog,
  type InsertActivityLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Seat operations
  getAllSeats(): Promise<Seat[]>;
  getSeatById(id: number): Promise<Seat | undefined>;
  getSeatByNumber(seatNumber: string): Promise<Seat | undefined>;
  updateSeatStatus(id: number, status: string): Promise<Seat>;
  createSeat(seat: InsertSeat): Promise<Seat>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getUserBookings(userId: string): Promise<Booking[]>;
  getBookingById(id: number): Promise<Booking | undefined>;
  cancelBooking(id: number): Promise<Booking>;
  getActiveBookings(): Promise<Booking[]>;
  
  // Feedback operations
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getAllFeedback(): Promise<Feedback[]>;
  
  // Sensor data operations
  updateSensorData(data: InsertSensorData): Promise<SensorData>;
  getLatestSensorData(): Promise<SensorData[]>;
  
  // Activity log operations
  createActivityLog(activity: InsertActivityLog): Promise<ActivityLog>;
  getRecentActivity(limit?: number): Promise<ActivityLog[]>;
  
  // Analytics operations
  getSeatUtilizationStats(): Promise<{
    totalSeats: number;
    occupiedSeats: number;
    availableSeats: number;
    utilizationRate: number;
  }>;
  
  getPeakHoursData(): Promise<{
    hour: string;
    utilizationRate: number;
  }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Seat operations
  async getAllSeats(): Promise<Seat[]> {
    return await db.select().from(seats);
  }

  async getSeatById(id: number): Promise<Seat | undefined> {
    const [seat] = await db.select().from(seats).where(eq(seats.id, id));
    return seat;
  }

  async getSeatByNumber(seatNumber: string): Promise<Seat | undefined> {
    const [seat] = await db.select().from(seats).where(eq(seats.seatNumber, seatNumber));
    return seat;
  }

  async updateSeatStatus(id: number, status: string): Promise<Seat> {
    const [seat] = await db
      .update(seats)
      .set({ status, updatedAt: new Date() })
      .where(eq(seats.id, id))
      .returning();
    return seat;
  }

  async createSeat(seat: InsertSeat): Promise<Seat> {
    const [newSeat] = await db.insert(seats).values(seat).returning();
    return newSeat;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
  }

  async getBookingById(id: number): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async cancelBooking(id: number): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  async getActiveBookings(): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.status, "active"))
      .orderBy(desc(bookings.createdAt));
  }

  // Feedback operations
  async createFeedback(feedback: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values(feedback).returning();
    return newFeedback;
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return await db
      .select()
      .from(feedback)
      .orderBy(desc(feedback.createdAt));
  }

  // Sensor data operations
  async updateSensorData(data: InsertSensorData): Promise<SensorData> {
    const [sensorRecord] = await db.insert(sensorData).values(data).returning();
    return sensorRecord;
  }

  async getLatestSensorData(): Promise<SensorData[]> {
    return await db
      .select()
      .from(sensorData)
      .orderBy(desc(sensorData.timestamp))
      .limit(100);
  }

  // Activity log operations
  async createActivityLog(activity: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db.insert(activityLog).values(activity).returning();
    return log;
  }

  async getRecentActivity(limit: number = 10): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.timestamp))
      .limit(limit);
  }

  // Analytics operations
  async getSeatUtilizationStats(): Promise<{
    totalSeats: number;
    occupiedSeats: number;
    availableSeats: number;
    utilizationRate: number;
  }> {
    const totalSeatsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats);
    
    const occupiedSeatsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats)
      .where(eq(seats.status, "occupied"));
    
    const availableSeatsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats)
      .where(eq(seats.status, "available"));

    const totalSeats = totalSeatsResult[0]?.count || 0;
    const occupiedSeats = occupiedSeatsResult[0]?.count || 0;
    const availableSeats = availableSeatsResult[0]?.count || 0;
    const utilizationRate = totalSeats > 0 ? (occupiedSeats / totalSeats) * 100 : 0;

    return {
      totalSeats,
      occupiedSeats,
      availableSeats,
      utilizationRate,
    };
  }

  async getPeakHoursData(): Promise<{
    hour: string;
    utilizationRate: number;
  }[]> {
    // This would typically involve complex analytics queries
    // For now, returning mock data structure that would be populated by real analytics
    return [
      { hour: "9:00 AM - 10:00 AM", utilizationRate: 95 },
      { hour: "10:00 AM - 11:00 AM", utilizationRate: 88 },
      { hour: "2:00 PM - 3:00 PM", utilizationRate: 72 },
      { hour: "4:00 PM - 5:00 PM", utilizationRate: 45 },
    ];
  }
}

export const storage = new DatabaseStorage();

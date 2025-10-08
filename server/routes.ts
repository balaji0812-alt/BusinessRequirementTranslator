import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBookingSchema, insertFeedbackSchema, insertSeatSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Seat routes
  app.get('/api/seats', isAuthenticated, async (req, res) => {
    try {
      const seats = await storage.getAllSeats();
      res.json(seats);
    } catch (error) {
      console.error("Error fetching seats:", error);
      res.status(500).json({ message: "Failed to fetch seats" });
    }
  });

  app.get('/api/seats/:id', isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const seat = await storage.getSeatById(id);
      if (!seat) {
        return res.status(404).json({ message: "Seat not found" });
      }
      res.json(seat);
    } catch (error) {
      console.error("Error fetching seat:", error);
      res.status(500).json({ message: "Failed to fetch seat" });
    }
  });

  app.post('/api/seats', isAuthenticated, async (req, res) => {
    try {
      const seatData = insertSeatSchema.parse(req.body);
      const seat = await storage.createSeat(seatData);
      res.status(201).json(seat);
    } catch (error) {
      console.error("Error creating seat:", error);
      res.status(400).json({ message: "Failed to create seat" });
    }
  });

  app.patch('/api/seats/:id/status', isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      const seat = await storage.updateSeatStatus(id, status);
      res.json(seat);
    } catch (error) {
      console.error("Error updating seat status:", error);
      res.status(500).json({ message: "Failed to update seat status" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId,
      });
      
      const booking = await storage.createBooking(bookingData);
      
      // Update seat status to reserved
      await storage.updateSeatStatus(bookingData.seatId, "reserved");
      
      // Log activity
      const seat = await storage.getSeatById(bookingData.seatId);
      if (seat) {
        await storage.createActivityLog({
          userId,
          action: "booked",
          seatNumber: seat.seatNumber,
        });
      }
      
      res.status(201).json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(400).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/bookings/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.patch('/api/bookings/:id/cancel', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const booking = await storage.getBookingById(id);
      if (!booking || booking.userId !== userId) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      const cancelledBooking = await storage.cancelBooking(id);
      
      // Update seat status back to available
      await storage.updateSeatStatus(booking.seatId, "available");
      
      // Log activity
      const seat = await storage.getSeatById(booking.seatId);
      if (seat) {
        await storage.createActivityLog({
          userId,
          action: "cancelled",
          seatNumber: seat.seatNumber,
        });
      }
      
      res.json(cancelledBooking);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      res.status(500).json({ message: "Failed to cancel booking" });
    }
  });

  // Feedback routes
  app.post('/api/feedback', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const feedbackData = insertFeedbackSchema.parse({
        ...req.body,
        userId,
      });
      
      const feedback = await storage.createFeedback(feedbackData);
      res.status(201).json(feedback);
    } catch (error) {
      console.error("Error creating feedback:", error);
      res.status(400).json({ message: "Failed to submit feedback" });
    }
  });

  app.get('/api/feedback', isAuthenticated, async (req, res) => {
    try {
      const feedback = await storage.getAllFeedback();
      res.json(feedback);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/utilization', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getSeatUtilizationStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching utilization stats:", error);
      res.status(500).json({ message: "Failed to fetch utilization stats" });
    }
  });

  app.get('/api/analytics/peak-hours', isAuthenticated, async (req, res) => {
    try {
      const peakHours = await storage.getPeakHoursData();
      res.json(peakHours);
    } catch (error) {
      console.error("Error fetching peak hours data:", error);
      res.status(500).json({ message: "Failed to fetch peak hours data" });
    }
  });

  // Activity routes
  app.get('/api/activity/recent', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await storage.getRecentActivity(limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // Sensor data simulation route
  app.post('/api/sensors/update', isAuthenticated, async (req, res) => {
    try {
      const { seatId, occupancyStatus } = req.body;
      const sensorRecord = await storage.updateSensorData({
        seatId,
        occupancyStatus,
      });
      
      // Update seat status based on sensor data
      const newStatus = occupancyStatus ? "occupied" : "available";
      await storage.updateSeatStatus(seatId, newStatus);
      
      res.json(sensorRecord);
    } catch (error) {
      console.error("Error updating sensor data:", error);
      res.status(500).json({ message: "Failed to update sensor data" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'sensor_update') {
          // Simulate IoT sensor updates
          const { seatId, occupancyStatus } = data;
          
          // Update sensor data
          await storage.updateSensorData({
            seatId,
            occupancyStatus,
          });
          
          // Update seat status
          const newStatus = occupancyStatus ? "occupied" : "available";
          await storage.updateSeatStatus(seatId, newStatus);
          
          // Broadcast update to all connected clients
          const updateMessage = JSON.stringify({
            type: 'seat_status_update',
            seatId,
            status: newStatus,
            timestamp: new Date().toISOString(),
          });
          
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(updateMessage);
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  // Simulate periodic sensor updates
  setInterval(async () => {
    try {
      const seats = await storage.getAllSeats();
      
      // Randomly update some seats
      for (const seat of seats.slice(0, 5)) {
        if (Math.random() < 0.1) { // 10% chance to update
          const occupancyStatus = Math.random() < 0.5;
          const newStatus = occupancyStatus ? "occupied" : "available";
          
          await storage.updateSensorData({
            seatId: seat.id,
            occupancyStatus,
          });
          
          await storage.updateSeatStatus(seat.id, newStatus);
          
          // Broadcast update
          const updateMessage = JSON.stringify({
            type: 'seat_status_update',
            seatId: seat.id,
            seatNumber: seat.seatNumber,
            status: newStatus,
            timestamp: new Date().toISOString(),
          });
          
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(updateMessage);
            }
          });
        }
      }
    } catch (error) {
      console.error('Error in periodic sensor simulation:', error);
    }
  }, 10000); // Update every 10 seconds

  return httpServer;
}

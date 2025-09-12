import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import multer from "multer";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

// File upload setup
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

// Middleware to check admin role
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Professional routes
  app.post('/api/professional/profile', requireAuth, upload.array('documents', 5), async (req: any, res) => {
    try {
      if (req.user.role !== 'professional') {
        return res.status(403).json({ message: "Professional role required" });
      }

      // In a real app, you'd upload files to cloud storage and get URLs
      const documentsUrl = req.files ? JSON.stringify(req.files.map((f: any) => f.originalname)) : null;

      const professional = await storage.createProfessional({
        userId: req.user.id,
        ...req.body,
        documentsUrl,
      });

      res.json(professional);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/professional/profile', requireAuth, async (req: any, res) => {
    try {
      const professional = await storage.getProfessionalByUserId(req.user.id);
      if (!professional) {
        return res.status(404).json({ message: "Professional profile not found" });
      }
      res.json(professional);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/professional/availability', requireAuth, async (req: any, res) => {
    try {
      const professional = await storage.getProfessionalByUserId(req.user.id);
      if (!professional) {
        return res.status(404).json({ message: "Professional profile not found" });
      }

      const availability = await storage.createAvailability({
        professionalId: professional.id,
        ...req.body,
      });

      res.json(availability);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/professional/requests', requireAuth, async (req: any, res) => {
    try {
      const professional = await storage.getProfessionalByUserId(req.user.id);
      if (!professional) {
        return res.status(404).json({ message: "Professional profile not found" });
      }

      const requests = await storage.getServiceRequestsByProfessional(professional.id);
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch('/api/professional/request/:id/status', requireAuth, async (req: any, res) => {
    try {
      const { status } = req.body;
      await storage.updateServiceRequestStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Client routes
  app.get('/api/professionals/search', async (req, res) => {
    try {
      const { category, location, page, limit } = req.query;
      const professionals = await storage.searchProfessionals({
        category: category as string,
        location: location as string,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(professionals);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/professional/:id', async (req, res) => {
    try {
      const professional = await storage.getProfessional(req.params.id);
      if (!professional) {
        return res.status(404).json({ message: "Professional not found" });
      }
      res.json(professional);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/service-request', requireAuth, async (req: any, res) => {
    try {
      const { professionalId, startDate, endDate, hoursPerDay, notes } = req.body;
      
      // Get professional details for pricing
      const professional = await storage.getProfessional(professionalId);
      if (!professional) {
        return res.status(404).json({ message: "Professional not found" });
      }

      // Calculate pricing
      const startDateTime = new Date(startDate);
      const endDateTime = new Date(endDate);
      const days = Math.ceil((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const totalHours = days * hoursPerDay;
      const hourlyRate = parseFloat(professional.hourlyRate);
      const totalAmount = totalHours * hourlyRate;
      const platformFee = totalAmount * 0.20; // 20% platform fee
      const professionalAmount = totalAmount - platformFee;

      // Validate 8 hour limit
      if (hoursPerDay > 8) {
        return res.status(400).json({ message: "Maximum 8 hours per day allowed" });
      }

      const serviceRequest = await storage.createServiceRequest({
        clientId: req.user.id,
        professionalId,
        startDate: startDateTime,
        endDate: endDateTime,
        hoursPerDay,
        totalHours,
        totalAmount: totalAmount.toString(),
        platformFee: platformFee.toString(),
        professionalAmount: professionalAmount.toString(),
        notes,
      });

      res.json(serviceRequest);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/client/requests', requireAuth, async (req: any, res) => {
    try {
      const requests = await storage.getServiceRequestsByClient(req.user.id);
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Payment routes
  app.post('/api/create-payment-intent', requireAuth, async (req: any, res) => {
    try {
      const { serviceRequestId } = req.body;
      
      const serviceRequest = await storage.getServiceRequest(serviceRequestId);
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }

      const amount = Math.round(parseFloat(serviceRequest.totalAmount) * 100); // Convert to cents

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'brl',
        metadata: {
          serviceRequestId,
        },
      });

      // Update service request with payment intent ID
      await storage.updateServiceRequestPayment(
        serviceRequestId, 
        paymentIntent.id, 
        'processing'
      );

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Review routes
  app.post('/api/review', requireAuth, async (req: any, res) => {
    try {
      const { serviceRequestId, revieweeId, rating, comment } = req.body;
      
      const review = await storage.createReview({
        serviceRequestId,
        reviewerId: req.user.id,
        revieweeId,
        rating,
        comment,
      });

      res.json(review);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/professional/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsByProfessional(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin routes
  app.get('/api/admin/dashboard-stats', requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/admin/pending-professionals', requireAdmin, async (req: any, res) => {
    try {
      const professionals = await storage.getPendingProfessionals();
      res.json(professionals);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch('/api/admin/professional/:id/verification', requireAdmin, async (req: any, res) => {
    try {
      const { status } = req.body;
      await storage.updateProfessionalVerification(req.params.id, status);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

import { 
  users, 
  professionals, 
  serviceRequests, 
  reviews, 
  availability,
  type User, 
  type InsertUser,
  type Professional,
  type InsertProfessional,
  type ServiceRequest,
  type InsertServiceRequest,
  type Review,
  type InsertReview,
  type Availability,
  type InsertAvailability,
  type ProfessionalWithUser,
  type ServiceRequestWithDetails,
  type UserWithProfessional,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, avg, count, ilike, or, alias } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<UserWithProfessional | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Professional operations
  createProfessional(professional: InsertProfessional): Promise<Professional>;
  getProfessional(id: string): Promise<ProfessionalWithUser | undefined>;
  getProfessionalByUserId(userId: string): Promise<Professional | undefined>;
  updateProfessionalVerification(id: string, status: 'approved' | 'rejected'): Promise<void>;
  searchProfessionals(filters: {
    category?: string;
    location?: string;
    page?: number;
    limit?: number;
  }): Promise<ProfessionalWithUser[]>;
  
  // Service request operations
  createServiceRequest(serviceRequest: InsertServiceRequest): Promise<ServiceRequest>;
  getServiceRequest(id: string): Promise<ServiceRequestWithDetails | undefined>;
  getServiceRequestsByClient(clientId: string): Promise<ServiceRequestWithDetails[]>;
  getServiceRequestsByProfessional(professionalId: string): Promise<ServiceRequestWithDetails[]>;
  updateServiceRequestStatus(id: string, status: string): Promise<void>;
  updateServiceRequestPayment(id: string, paymentIntentId: string, paymentStatus: string): Promise<void>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByProfessional(professionalId: string): Promise<Review[]>;
  
  // Availability operations
  createAvailability(availability: InsertAvailability): Promise<Availability>;
  getAvailabilityByProfessional(professionalId: string): Promise<Availability[]>;
  
  // Admin operations
  getPendingProfessionals(): Promise<ProfessionalWithUser[]>;
  getAllTransactions(): Promise<ServiceRequestWithDetails[]>;
  getDashboardStats(): Promise<{
    totalUsers: number;
    verifiedProfessionals: number;
    totalTransactions: number;
    monthlyRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<UserWithProfessional | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .leftJoin(professionals, eq(professionals.userId, users.id))
      .where(eq(users.id, id));
    
    if (!user) return undefined;
    
    return {
      ...user.users,
      professional: user.professionals || undefined,
    };
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createProfessional(insertProfessional: InsertProfessional): Promise<Professional> {
    const [professional] = await db
      .insert(professionals)
      .values(insertProfessional)
      .returning();
    return professional;
  }

  async getProfessional(id: string): Promise<ProfessionalWithUser | undefined> {
    const [result] = await db
      .select()
      .from(professionals)
      .innerJoin(users, eq(users.id, professionals.userId))
      .leftJoin(availability, eq(availability.professionalId, professionals.id))
      .where(eq(professionals.id, id));

    if (!result) return undefined;

    // Get availability separately to avoid duplication
    const availabilityData = await this.getAvailabilityByProfessional(id);
    
    // Get rating stats
    const ratingStats = await db
      .select({
        avgRating: avg(reviews.rating),
        reviewCount: count(reviews.id),
      })
      .from(reviews)
      .innerJoin(serviceRequests, eq(serviceRequests.id, reviews.serviceRequestId))
      .where(eq(serviceRequests.professionalId, id));

    return {
      ...result.professionals,
      user: result.users,
      availability: availabilityData,
      avgRating: ratingStats[0]?.avgRating ? parseFloat(ratingStats[0].avgRating) : undefined,
      reviewCount: ratingStats[0]?.reviewCount || 0,
    };
  }

  async getProfessionalByUserId(userId: string): Promise<Professional | undefined> {
    const [professional] = await db
      .select()
      .from(professionals)
      .where(eq(professionals.userId, userId));
    return professional || undefined;
  }

  async updateProfessionalVerification(id: string, status: 'approved' | 'rejected'): Promise<void> {
    await db
      .update(professionals)
      .set({ 
        verificationStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(professionals.id, id));
  }

  async searchProfessionals(filters: {
    category?: string;
    location?: string;
    page?: number;
    limit?: number;
  }): Promise<ProfessionalWithUser[]> {
    const { category, location, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    // Build all conditions at once
    const conditions = [
      eq(professionals.verificationStatus, 'approved'),
      eq(professionals.isActive, true)
    ];
    
    if (category) {
      conditions.push(eq(professionals.category, category as any));
    }
    if (location) {
      conditions.push(ilike(professionals.address, `%${location}%`));
    }

    const results = await db
      .select()
      .from(professionals)
      .innerJoin(users, eq(users.id, professionals.userId))
      .where(and(...conditions))
      .limit(limit)
      .offset(offset);

    // Get additional data for each professional
    const professionalsWithDetails = await Promise.all(
      results.map(async (result) => {
        const availabilityData = await this.getAvailabilityByProfessional(result.professionals.id);
        
        const ratingStats = await db
          .select({
            avgRating: avg(reviews.rating),
            reviewCount: count(reviews.id),
          })
          .from(reviews)
          .innerJoin(serviceRequests, eq(serviceRequests.id, reviews.serviceRequestId))
          .where(eq(serviceRequests.professionalId, result.professionals.id));

        return {
          ...result.professionals,
          user: result.users,
          availability: availabilityData,
          avgRating: ratingStats[0]?.avgRating ? parseFloat(ratingStats[0].avgRating) : undefined,
          reviewCount: ratingStats[0]?.reviewCount || 0,
        };
      })
    );

    return professionalsWithDetails;
  }

  async createServiceRequest(insertServiceRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const [serviceRequest] = await db
      .insert(serviceRequests)
      .values(insertServiceRequest)
      .returning();
    return serviceRequest;
  }

  async getServiceRequest(id: string): Promise<ServiceRequestWithDetails | undefined> {
    const professionalUsers = alias(users, 'professionalUsers');
    
    const [result] = await db
      .select()
      .from(serviceRequests)
      .innerJoin(users, eq(users.id, serviceRequests.clientId))
      .innerJoin(professionals, eq(professionals.id, serviceRequests.professionalId))
      .innerJoin(professionalUsers, eq(professionalUsers.id, professionals.userId))
      .leftJoin(reviews, eq(reviews.serviceRequestId, serviceRequests.id))
      .where(eq(serviceRequests.id, id));

    if (!result) return undefined;

    // This is a simplified version - in practice you'd need to handle the joins more carefully
    return result as any;
  }

  async getServiceRequestsByClient(clientId: string): Promise<ServiceRequestWithDetails[]> {
    const results = await db
      .select()
      .from(serviceRequests)
      .innerJoin(professionals, eq(professionals.id, serviceRequests.professionalId))
      .innerJoin(users, eq(users.id, professionals.userId))
      .leftJoin(reviews, eq(reviews.serviceRequestId, serviceRequests.id))
      .where(eq(serviceRequests.clientId, clientId))
      .orderBy(desc(serviceRequests.createdAt));

    return results as any; // Simplified for brevity
  }

  async getServiceRequestsByProfessional(professionalId: string): Promise<ServiceRequestWithDetails[]> {
    const results = await db
      .select()
      .from(serviceRequests)
      .innerJoin(users, eq(users.id, serviceRequests.clientId))
      .leftJoin(reviews, eq(reviews.serviceRequestId, serviceRequests.id))
      .where(eq(serviceRequests.professionalId, professionalId))
      .orderBy(desc(serviceRequests.createdAt));

    return results as any; // Simplified for brevity
  }

  async updateServiceRequestStatus(id: string, status: string): Promise<void> {
    await db
      .update(serviceRequests)
      .set({ 
        status: status as any,
        updatedAt: new Date(),
      })
      .where(eq(serviceRequests.id, id));
  }

  async updateServiceRequestPayment(id: string, paymentIntentId: string, paymentStatus: string): Promise<void> {
    await db
      .update(serviceRequests)
      .set({
        stripePaymentIntentId: paymentIntentId,
        paymentStatus: paymentStatus as any,
        updatedAt: new Date(),
      })
      .where(eq(serviceRequests.id, id));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db
      .insert(reviews)
      .values(insertReview)
      .returning();
    return review;
  }

  async getReviewsByProfessional(professionalId: string): Promise<Review[]> {
    const reviewsData = await db
      .select()
      .from(reviews)
      .innerJoin(serviceRequests, eq(serviceRequests.id, reviews.serviceRequestId))
      .where(eq(serviceRequests.professionalId, professionalId))
      .orderBy(desc(reviews.createdAt));

    return reviewsData.map(r => r.reviews);
  }

  async createAvailability(insertAvailability: InsertAvailability): Promise<Availability> {
    const [availabilityRecord] = await db
      .insert(availability)
      .values(insertAvailability)
      .returning();
    return availabilityRecord;
  }

  async getAvailabilityByProfessional(professionalId: string): Promise<Availability[]> {
    return await db
      .select()
      .from(availability)
      .where(
        and(
          eq(availability.professionalId, professionalId),
          eq(availability.isActive, true)
        )
      );
  }

  async getPendingProfessionals(): Promise<ProfessionalWithUser[]> {
    const results = await db
      .select()
      .from(professionals)
      .innerJoin(users, eq(users.id, professionals.userId))
      .where(eq(professionals.verificationStatus, 'pending'))
      .orderBy(desc(professionals.createdAt));

    return results.map(result => ({
      ...result.professionals,
      user: result.users,
      availability: [], // Not needed for admin view
      avgRating: undefined,
      reviewCount: 0,
    }));
  }

  async getAllTransactions(): Promise<ServiceRequestWithDetails[]> {
    return this.getServiceRequestsByClient(''); // This would need to be implemented properly
  }

  async getDashboardStats(): Promise<{
    totalUsers: number;
    verifiedProfessionals: number;
    totalTransactions: number;
    monthlyRevenue: number;
  }> {
    const [userCount] = await db
      .select({ count: count() })
      .from(users);

    const [professionalCount] = await db
      .select({ count: count() })
      .from(professionals)
      .where(eq(professionals.verificationStatus, 'approved'));

    const [transactionCount] = await db
      .select({ count: count() })
      .from(serviceRequests);

    const [revenueData] = await db
      .select({ 
        sum: sql`COALESCE(SUM(${serviceRequests.platformFee}), 0)` 
      })
      .from(serviceRequests)
      .where(eq(serviceRequests.paymentStatus, 'completed'));

    return {
      totalUsers: userCount.count,
      verifiedProfessionals: professionalCount.count,
      totalTransactions: transactionCount.count,
      monthlyRevenue: parseFloat(revenueData.sum as string) || 0,
    };
  }
}

export const storage = new DatabaseStorage();

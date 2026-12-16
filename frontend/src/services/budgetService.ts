import { itineraryService } from "@/services/itineraryService";
import { expenseService } from "@/services/expenseService";
import { sumEstimatedCosts } from "@/utils/costCalculations";

export const budgetService = {
  async getPlannedItineraryCost(tripId: string): Promise<number> {
    const activities = await itineraryService.listByTripId(tripId);
    return sumEstimatedCosts(activities);
  },

  async getSignedReceiptUrl(path: string): Promise<string> {
    return expenseService.getSignedReceiptUrl(path);
  },
};


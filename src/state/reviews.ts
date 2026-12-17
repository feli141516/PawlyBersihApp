import type { AppUser, CleanerReview, Order } from "./CleanMateContext";

export type ReviewSubmissionStatus = "submitted" | "duplicate" | "ineligible";

export function getReviewSubmissionStatus(
  currentUser: AppUser | null,
  order: Order | undefined,
  reviews: CleanerReview[],
  rating: number,
): ReviewSubmissionStatus {
  if (
    !order ||
    order.status !== "completed" ||
    currentUser?.role !== "customer" ||
    order.customer.email !== currentUser.email ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return "ineligible";
  }
  return reviews.some((review) => review.orderId === order.id) ? "duplicate" : "submitted";
}

export function getRatingSummary(reviews: CleanerReview[]) {
  return {
    average: reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0,
    count: reviews.length,
  };
}

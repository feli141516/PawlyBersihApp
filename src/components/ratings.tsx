import type { CleanerReview } from "../state/CleanMateContext";
import { getRatingSummary } from "../state/reviews";

export function RatingSummary({ reviews }: { reviews: CleanerReview[] }) {
  if (!reviews.length) {
    return <span className="rating-summary empty">☆ Belum ada rating</span>;
  }
  const { average } = getRatingSummary(reviews);
  return (
    <span
      className="rating-summary"
      aria-label={`${average.toFixed(1)} dari 5, ${reviews.length} ulasan`}
    >
      <b>
        ★ {average.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </b>{" "}
      ({reviews.length} ulasan)
    </span>
  );
}

export function ReviewList({
  reviews,
  showOrder = false,
  showCustomer = false,
}: {
  reviews: CleanerReview[];
  showOrder?: boolean;
  showCustomer?: boolean;
}) {
  if (!reviews.length) return <p className="review-empty">Belum ada ulasan Customer.</p>;
  return (
    <div className="review-list">
      {reviews.map((review) => (
        <article className="review-card" key={review.orderId}>
          <div>
            <span aria-label={`${review.rating} dari 5 bintang`}>
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </span>
            <time dateTime={review.createdAt}>
              {new Date(review.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
            </time>
          </div>
          <b>{review.serviceName}</b>
          {showOrder && <small>Pesanan {review.orderId}</small>}
          {showCustomer && <small>Customer: {review.customerName}</small>}
          {review.comment && <p>“{review.comment}”</p>}
        </article>
      ))}
    </div>
  );
}

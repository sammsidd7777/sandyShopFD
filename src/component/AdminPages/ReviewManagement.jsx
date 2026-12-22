import { CheckCircle2, EyeOff, MessageSquareText, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import {
  useDeleteReviewMutation,
  useGetAdminReviewsQuery,
  useUpdateReviewMutation,
} from "../../store/adminApi";

const ReviewManagement = () => {
  const { data: reviews = [], isLoading } = useGetAdminReviewsQuery();
  const [updateReview] = useUpdateReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><MessageSquareText size={13} /> Community</p>
            <h1>Customer Reviews &amp; Ratings</h1>
            <p className="admin-subtitle">Approve, hide, or remove product reviews submitted by shoppers.</p>
          </div>
          <span className="order-list-total">{reviews.length} reviews</span>
        </div>

        <section className="management-panel">
          {isLoading ? (
            <p className="loading-state">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="empty-state">No customer reviews yet.</p>
          ) : (
            <div className="admin-list-stack">
              {reviews.map((rev) => (
                <article key={rev._id} className="admin-entity-row">
                  <div>
                    <div className="review-admin-meta">
                      <strong>{rev.title}</strong>
                      <span className="review-star-badge">
                        <Star size={12} fill="currentColor" /> {rev.rating}/5
                      </span>
                      <span className={`status-toggle ${rev.isApproved ? "active" : ""}`}>
                        {rev.isApproved ? "Approved" : "Hidden"}
                      </span>
                    </div>
                    <p style={{ margin: "4px 0" }}>{rev.comment}</p>
                    <small>
                      Product: <b>{rev.productId?.productName || "Unknown"}</b> · By {rev.customerId?.name || "Customer"}
                    </small>
                  </div>
                  <div className="admin-entity-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      title={rev.isApproved ? "Hide review" : "Approve review"}
                      onClick={async () => {
                        await updateReview({ id: rev._id, isApproved: !rev.isApproved }).unwrap();
                        toast.success(rev.isApproved ? "Review hidden" : "Review approved");
                      }}
                    >
                      {rev.isApproved ? <EyeOff size={15} /> : <CheckCircle2 size={15} />}
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete review"
                      onClick={async () => {
                        if (!window.confirm("Delete this review permanently?")) return;
                        await deleteReview(rev._id).unwrap();
                        toast.success("Review deleted");
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default ReviewManagement;

import Icon from "../../../components/ui/Icon";
import type { ProfileReview } from "../types/profile.types";
import ProfileCard from "./ProfileCard";

interface ReviewsCardProps {
  reviews: ProfileReview[];
}

const ratingBreakdown = [
  { stars: 5, count: 28 },
  { stars: 4, count: 3 },
  { stars: 3, count: 1 },
  { stars: 2, count: 0 },
  { stars: 1, count: 0 },
];

export default function ReviewsCard({ reviews }: ReviewsCardProps) {
  return (
    <ProfileCard id="ratings-reviews" title="Ratings & reviews">
      <div className="grid gap-6 sm:grid-cols-[minmax(8rem,0.65fr)_minmax(0,1.35fr)]">
        <div className="flex flex-col items-center justify-center rounded-xl bg-canvas p-4 text-center">
          <p className="text-4xl font-bold text-ink">4.8</p>
          <div
            className="mt-1 flex text-amber-brand"
            aria-label="Rated 4.8 out of 5"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Icon key={index} name="star" filled className="text-lg" />
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-muted">Based on 32 reviews</p>
        </div>
        <div className="space-y-2.5">
          {ratingBreakdown.map((row) => (
            <div key={row.stars} className="flex items-center gap-2 text-xs">
              <span className="w-8 shrink-0 text-ink-muted">
                {row.stars} star
              </span>
              <div
                className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
                role="meter"
                aria-label={`${row.stars}-star reviews`}
                aria-valuemin={0}
                aria-valuemax={32}
                aria-valuenow={row.count}
              >
                <div
                  className="h-full rounded-full bg-amber-brand"
                  style={{ width: `${(row.count / 32) * 100}%` }}
                />
              </div>
              <span className="w-5 text-right text-ink-muted">{row.count}</span>
            </div>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-border">
        {reviews.map((review) => (
          <li key={review.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-ink">{review.author}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{review.route}</p>
              </div>
              <time className="text-xs text-ink-muted">{review.date}</time>
            </div>
            <div
              className="mt-2 flex text-amber-brand"
              aria-label={`${review.rating} out of 5 stars`}
            >
              {Array.from({ length: review.rating }, (_, index) => (
                <Icon key={index} name="star" filled className="text-base" />
              ))}
            </div>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              {review.message}
            </p>
          </li>
        ))}
      </ul>
    </ProfileCard>
  );
}

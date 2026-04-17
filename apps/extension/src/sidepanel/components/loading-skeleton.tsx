type LoadingSkeletonProps = {
  variant: "hero" | "card";
};

export function LoadingSkeleton({ variant }: LoadingSkeletonProps) {
  return (
    <div className={`skeleton skeleton--${variant}`}>
      <div className="skeleton__line skeleton__line--lg" />
      <div className="skeleton__line" />
      <div className="skeleton__line skeleton__line--sm" />
    </div>
  );
}

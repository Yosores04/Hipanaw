import { EmptyState } from '@/components/ui';
export default function NotFound() {
  return (
    <div className="container section">
      <EmptyState
        title="A little off the beaten path."
        description="This page isn't on our map. Let's get you back to exploring."
        href="/"
        label="Back to HIPANAW"
      />
    </div>
  );
}

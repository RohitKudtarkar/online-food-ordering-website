import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-brand-peach/80 dark:bg-brand-darkCard text-brand-orange flex items-center justify-center mx-auto">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-brand-charcoal dark:text-white">404</h1>
      <p className="text-sm sm:text-base text-[#6E6259] dark:text-[#B8ADA3]">
        That page isn't on our menu. Let's get you back to fresh dishes.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/" className="btn-primary px-6 py-3 text-sm">
          Back to Home
        </Link>
        <Link to="/menu" className="btn-secondary px-6 py-3 text-sm">
          Explore Menu
        </Link>
      </div>
    </div>
  );
}
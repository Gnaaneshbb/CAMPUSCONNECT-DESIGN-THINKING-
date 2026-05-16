import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ onSubmit, title = "Rate", disabled = false }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(disabled);

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit({ score: rating, feedback });
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="text-green-600 text-sm font-medium mt-2">
        ✓ Rating submitted
      </div>
    );
  }

  return (
    <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
      <h4 className="text-sm font-medium text-gray-700 mb-2">{title}</h4>
      <div className="flex space-x-1 mb-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="focus:outline-none transition-transform hover:scale-110"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              className={`w-6 h-6 ${
                star <= (hover || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        className="w-full text-sm p-2 text-black bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mb-3"
        placeholder="Optional feedback..."
        rows="2"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
      />
      <button
        onClick={handleSubmit}
        disabled={rating === 0}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Submit Rating
      </button>
    </div>
  );
}

export default function Card({ children, className = '' }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 p-5 border border-primary-50 ${className}`}
    >
      {children}
    </div>
  );
}
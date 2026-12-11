export default function MovieCard({ movie, onClick, onBook }) {
  return (
    <article className="movie-card group overflow-hidden rounded-lg bg-netflix-dark transition-transform duration-300 hover:scale-[1.03]">
      <button
        type="button"
        onClick={() => onClick(movie)}
        className="block w-full cursor-pointer text-left"
      >
        <img
          src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}
          alt={movie.Title}
          className="movie-card-poster w-full aspect-[2/3] object-cover"
        />
        <div className="p-3 pb-2">
          <h3 className="truncate font-semibold">{movie.Title}</h3>
          <p className="text-sm text-gray-400">{movie.Year}</p>
        </div>
      </button>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => onBook(movie)}
          className="movie-card-book w-full rounded bg-netflix-red px-3 py-2 text-sm font-semibold transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-300"
        >
          Book PVR tickets
        </button>
      </div>
    </article>
  );
}

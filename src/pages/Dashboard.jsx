import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import MovieCard from '../components/MovieCard';
import { searchMovies, getMovieById } from '../services/omdb';

const cinemas = [
  'PVR Orion Mall, Bengaluru',
  'PVR Phoenix Marketcity, Mumbai',
  'PVR Select Citywalk, Delhi',
  'PVR Lulu Mall, Kochi',
];
const showtimes = ['10:30 AM', '1:45 PM', '5:15 PM', '8:30 PM'];
const seatRows = ['A', 'B', 'C', 'D', 'E', 'F'];
const unavailableSeats = new Set(['A3', 'A4', 'B6', 'C2', 'D5', 'E7', 'F1', 'F2']);
const ticketPrice = 250;

function getBookingDates() {
  return Array.from({ length: 4 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    return {
      value,
      label: date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    };
  });
}

export default function Dashboard() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState('batman');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [bookingMovie, setBookingMovie] = useState(null);
  const [selectedCinema, setSelectedCinema] = useState(cinemas[0]);
  const [selectedDate, setSelectedDate] = useState(getBookingDates()[0].value);
  const [selectedShowtime, setSelectedShowtime] = useState(showtimes[0]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);
  const bookingDates = getBookingDates();

  const fetchMovies = useCallback(async (searchTerm) => {
    if (!searchTerm?.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await searchMovies(searchTerm);
      setMovies(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies(query);
  }, [query, fetchMovies]);

  const handleSearch = (value) => setQuery(value || '');

  const handleMovieClick = async (movie) => {
    setSelectedMovie(null);
    setDetailLoading(true);
    try {
      const detail = await getMovieById(movie.imdbID);
      setSelectedMovie(detail);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const openBooking = (movie) => {
    setSelectedMovie(null);
    setBookingMovie(movie);
    setSelectedSeats([]);
    setBookingConfirmation(null);
  };

  const toggleSeat = (seat) => {
    setSelectedSeats((seats) => (
      seats.includes(seat) ? seats.filter((item) => item !== seat) : [...seats, seat]
    ));
  };

  const confirmBooking = () => {
    setBookingConfirmation({
      reference: `PVR-${Date.now().toString().slice(-6)}`,
      cinema: selectedCinema,
      date: bookingDates.find((date) => date.value === selectedDate)?.label,
      showtime: selectedShowtime,
      seats: [...selectedSeats],
    });
  };

  return (
    <div className="cinema-dashboard pt-16 min-h-screen">
      <Navbar showSearch={false} />
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-netflix-red">
              Your next movie night
            </p>
            <h1 className="text-3xl font-bold sm:text-4xl">Movies &amp; PVR tickets</h1>
            <p className="mt-2 text-gray-400">Pick a movie, choose a show, and book your seats.</p>
          </div>
        <input
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          aria-label="Search movies"
          className="cinema-search w-full rounded border border-gray-600 bg-netflix-dark px-4 py-3 focus:border-netflix-red focus:outline-none sm:max-w-sm"
        />
        </div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Browse movies</h2>
          <span className="text-sm text-gray-400">Select a movie to view details or book tickets</span>
        </div>
        {loading && (
          <div className="flex justify-center py-12">
            <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {error && !loading && <p className="text-red-500 py-4">{error}</p>}
        {!loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                onClick={handleMovieClick}
                onBook={openBooking}
              />
            ))}
          </div>
        )}
      </div>

      {/* Movie details modal */}
      {detailLoading && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {selectedMovie && !detailLoading && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="bg-netflix-dark rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}
              alt={selectedMovie.Title}
              className="w-full rounded mb-4"
            />
            <h2 className="text-2xl font-bold">{selectedMovie.Title}</h2>
            <p className="text-gray-400">{selectedMovie.Year} · {selectedMovie.Rated}</p>
            <p className="mt-2">{selectedMovie.Plot}</p>
            <p className="mt-2 text-sm text-gray-400">Director: {selectedMovie.Director}</p>
            <p className="text-sm text-gray-400">Actors: {selectedMovie.Actors}</p>
            <button
              onClick={() => openBooking(selectedMovie)}
              className="mt-4 w-full rounded bg-netflix-red py-2 font-semibold transition hover:bg-red-600"
            >
              Book PVR tickets
            </button>
            <button
              onClick={() => setSelectedMovie(null)}
              className="mt-2 w-full rounded border border-gray-600 py-2 transition hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {bookingMovie && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setBookingMovie(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="booking-dialog max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/10 bg-netflix-dark p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-netflix-red">PVR Cinemas</p>
                <h2 id="booking-title" className="mt-1 text-2xl font-bold">
                  {bookingConfirmation ? 'Booking confirmed' : `Book ${bookingMovie.Title}`}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close booking"
                onClick={() => setBookingMovie(null)}
                className="rounded px-3 py-1 text-2xl leading-none text-gray-400 hover:bg-white/10 hover:text-white"
              >
                &times;
              </button>
            </div>

            {bookingConfirmation ? (
              <div className="rounded-lg border border-green-500/40 bg-green-500/10 p-5">
                <p className="text-lg font-semibold text-green-300">Your demo booking is ready!</p>
                <p className="mt-1 text-sm text-gray-300">Booking reference: {bookingConfirmation.reference}</p>
                <div className="mt-4 space-y-1 text-sm text-gray-300">
                  <p>{bookingMovie.Title}</p>
                  <p>{bookingConfirmation.cinema}</p>
                  <p>{bookingConfirmation.date} · {bookingConfirmation.showtime}</p>
                  <p>Seats: {bookingConfirmation.seats.join(', ')}</p>
                  <p>Total: ₹{bookingConfirmation.seats.length * ticketPrice}</p>
                </div>
                <p className="mt-4 text-xs text-gray-400">
                  This is a demo only; it does not contact PVR or charge you.
                </p>
                <button
                  type="button"
                  onClick={() => setBookingMovie(null)}
                  className="mt-5 w-full rounded bg-netflix-red py-3 font-semibold transition hover:bg-red-600"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="mb-5 text-sm text-gray-400">
                  Choose a cinema, showtime, and seats. Live availability and payment are not connected in this demo.
                </p>

                <label htmlFor="pvr-cinema" className="mb-2 block text-sm font-medium">Cinema</label>
                <select
                  id="pvr-cinema"
                  value={selectedCinema}
                  onChange={(event) => {
                    setSelectedCinema(event.target.value);
                    setSelectedSeats([]);
                  }}
                  className="mb-5 w-full rounded border border-gray-600 bg-netflix-black px-3 py-3 focus:border-netflix-red focus:outline-none"
                >
                  {cinemas.map((cinema) => <option key={cinema}>{cinema}</option>)}
                </select>

                <h3 className="mb-2 text-sm font-medium">Choose a date</h3>
                <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {bookingDates.map((date) => (
                    <button
                      type="button"
                      key={date.value}
                      aria-pressed={selectedDate === date.value}
                      onClick={() => {
                        setSelectedDate(date.value);
                        setSelectedSeats([]);
                      }}
                      className={`rounded border px-3 py-3 text-sm transition ${
                        selectedDate === date.value
                          ? 'border-netflix-red bg-netflix-red font-semibold'
                          : 'border-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {date.label}
                    </button>
                  ))}
                </div>

                <h3 className="mb-2 text-sm font-medium">Showtime</h3>
                <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {showtimes.map((showtime) => (
                    <button
                      type="button"
                      key={showtime}
                      aria-pressed={selectedShowtime === showtime}
                      onClick={() => {
                        setSelectedShowtime(showtime);
                        setSelectedSeats([]);
                      }}
                      className={`rounded border px-3 py-2 text-sm transition ${
                        selectedShowtime === showtime
                          ? 'border-netflix-red bg-netflix-red font-semibold'
                          : 'border-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {showtime}
                    </button>
                  ))}
                </div>

                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-medium">Select seats</h3>
                  <span className="text-xs text-gray-400">₹{ticketPrice} per seat</span>
                </div>
                <div className="mb-4 rounded-lg bg-netflix-black p-4">
                  <div className="mb-5 rounded-b-[50%] border-t-4 border-gray-400/70 pb-2 pt-1 text-center text-xs uppercase tracking-[0.3em] text-gray-400">
                    Screen
                  </div>
                  <div className="space-y-2" role="group" aria-label="Choose seats">
                    {seatRows.map((row) => (
                      <div key={row} className="flex items-center justify-center gap-2">
                        <span className="w-4 text-xs text-gray-400">{row}</span>
                        {Array.from({ length: 8 }, (_, index) => {
                          const seat = `${row}${index + 1}`;
                          const isUnavailable = unavailableSeats.has(seat);
                          const isSelected = selectedSeats.includes(seat);

                          return (
                            <button
                              type="button"
                              key={seat}
                              disabled={isUnavailable}
                              aria-label={`Seat ${seat}${isUnavailable ? ', unavailable' : ''}`}
                              aria-pressed={isSelected}
                              onClick={() => toggleSeat(seat)}
                              className={`h-8 w-8 rounded-t-lg text-[10px] transition sm:h-9 sm:w-9 ${
                                isUnavailable
                                  ? 'cursor-not-allowed bg-gray-700 text-gray-500'
                                  : isSelected
                                    ? 'bg-netflix-red text-white'
                                    : 'border border-green-500/70 text-green-300 hover:bg-green-500/20'
                              }`}
                            >
                              {index + 1}
                            </button>
                          );
                        })}
                        <span className="w-4 text-xs text-gray-400">{row}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-center gap-5 text-xs text-gray-400">
                    <span><span className="mr-1 inline-block h-3 w-3 rounded-sm border border-green-500" />Available</span>
                    <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-netflix-red" />Selected</span>
                    <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-gray-700" />Unavailable</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <div>
                    <p className="text-sm text-gray-400">
                      {selectedSeats.length ? `Seats: ${selectedSeats.join(', ')}` : 'No seats selected'}
                    </p>
                    <p className="font-semibold">Total: ₹{selectedSeats.length * ticketPrice}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!selectedSeats.length}
                    onClick={confirmBooking}
                    className="rounded bg-netflix-red px-5 py-3 font-semibold transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Confirm booking
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

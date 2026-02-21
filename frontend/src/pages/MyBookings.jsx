import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBookingsByEmail } from '../lib/api';
import { Mail, Calendar, Clock, Loader2, User, ChevronRight } from 'lucide-react';

export default function MyBookings() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialEmail = searchParams.get('email') || localStorage.getItem('userEmail') || '';

    const [email, setEmail] = useState(initialEmail);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        if (initialEmail) {
            handleSearch(null, initialEmail);
        }
    }, []);

    const handleSearch = async (e, searchEmail = email) => {
        if (e) e.preventDefault();
        if (!searchEmail) return;

        setLoading(true);
        setError('');
        setHasSearched(true);
        
        try {
            const data = await getBookingsByEmail(searchEmail);
            setBookings(data.bookings);
            localStorage.setItem('userEmail', searchEmail);
            setSearchParams({ email: searchEmail });
        } catch (err) {
            setError('Failed to fetch bookings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
            case 'Pending': return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Completed': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">My Bookings</h1>
                <p className="text-gray-500 mb-6 font-medium">Enter your email address to view all your past and upcoming sessions.</p>
                
                <form onSubmit={handleSearch} className="flex gap-4 max-w-xl">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="email"
                            required
                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-shadow shadow-sm"
                            placeholder="your.email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !email}
                        className="flex justify-center items-center py-3 px-6 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-all hover:-translate-y-0.5"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Find Bookings'}
                    </button>
                </form>
            </div>

            {hasSearched && (
                <div className="space-y-6">
                    {error ? (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl shadow-sm text-center font-medium">
                            {error}
                        </div>
                    ) : bookings.length === 0 && !loading ? (
                        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900">No bookings found</h3>
                            <p className="mt-2 text-gray-500 max-w-md mx-auto">We couldn't find any bookings associated with <span className="font-semibold">{email}</span>. Make sure you entered correctly.</p>
                        </div>
                    ) : (
                        <div className="grid gap-6 animate-fade-in">
                            {bookings.map((booking) => (
                                <div key={booking._id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:shadow-md transition-shadow">
                                    <div className="space-y-4 w-full sm:w-auto">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center border border-primary-100">
                                                <User className="h-6 w-6 text-primary-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{booking.expert?.name || 'Unknown Expert'}</h3>
                                                <p className="text-sm font-medium text-gray-500">{booking.expert?.category || 'General'}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl">
                                            <div className="flex items-center text-gray-700">
                                                <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                                                <span className="font-medium text-sm">{new Date(booking.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric'})}</span>
                                            </div>
                                            <div className="flex items-center text-gray-700">
                                                <Clock className="h-5 w-5 text-gray-400 mr-2" />
                                                <span className="font-medium text-sm">{booking.timeSlot}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-6 sm:mt-0 flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusStyle(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                        <button className="text-primary-600 hover:text-primary-800 text-sm font-semibold flex items-center group">
                                            View Details <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

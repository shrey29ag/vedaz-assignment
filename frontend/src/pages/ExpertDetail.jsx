import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, addDays, startOfToday, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, Clock, User, Star, Briefcase, Mail, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import { getExpertById, createBooking } from '../lib/api';
import { socket, connectSocket, disconnectSocket } from '../lib/socket';

export default function ExpertDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [expert, setExpert] = useState(null);
    const [bookings, setBookings] = useState([]); // Booked slots
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState(null);

    const [selectedDate, setSelectedDate] = useState(startOfToday());
    const [selectedSlot, setSelectedSlot] = useState('');
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', notes: '' });
    const [formErrors, setFormErrors] = useState({});

    const dates = Array.from({ length: 7 }).map((_, i) => addDays(startOfToday(), i));

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await getExpertById(id);
                setExpert(data.expert);
                setBookings(data.bookings);
            } catch (err) {
                setError('Failed to load expert details');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();

        connectSocket();
        socket.on('slot_updated', (data) => {
            if (data.expertId === id) {
                setBookings((prev) => [...prev, data]);
            }
        });

        return () => {
            socket.off('slot_updated');
            disconnectSocket();
        };
    }, [id]);

    const formattedSelectedDate = format(selectedDate, 'yyyy-MM-dd');

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const validateForm = () => {
        const errors = {};
        if (!formData.name) errors.name = 'Name is required';
        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Email address is invalid';
        }
        if (!formData.phone) errors.phone = 'Phone number is required';
        else if (formData.phone.length < 10) errors.phone = 'Phone number must be at least 10 digits';
        if (!selectedSlot) errors.slot = 'Please select a time slot';
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setError('');
        setBookingSuccess(null);

        if (!validateForm()) return;

        try {
            await createBooking({
                expert: id,
                ...formData,
                date: formattedSelectedDate,
                timeSlot: selectedSlot
            });

            setBookingSuccess('Your session has been successfully booked!');
            setFormData({ name: '', email: '', phone: '', notes: '' });
            setSelectedSlot('');
            
            setTimeout(() => {
                navigate(`/my-bookings?email=${formData.email}`);
            }, 2000);

        } catch (err) {
            setError(err.response?.data?.error || 'Failed to complete booking');
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );
    if (error && !expert) return <div className="text-center text-red-600 mt-10 text-lg font-medium bg-red-50 p-6 rounded-2xl">{error}</div>;
    if (!expert) return null;

    const bookedSlotsOnDate = bookings
        .filter(b => b.date === formattedSelectedDate && b.status !== 'Cancelled')
        .map(b => b.timeSlot);

    return (
        <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Col: Expert Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center sticky top-8">
                        <div className="w-32 h-32 rounded-full mx-auto bg-gradient-to-br from-primary-100 to-indigo-50 flex items-center justify-center text-primary-600 text-5xl font-bold mb-6 shadow-inner border-4 border-white ring-1 ring-gray-100">
                            {expert.name.charAt(0)}
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">{expert.name}</h1>
                        <p className="inline-flex items-center px-3 py-1 mt-2 rounded-full text-sm font-medium bg-primary-50 text-primary-700">
                            {expert.category}
                        </p>
                        
                        <div className="mt-8 space-y-4 text-left">
                            <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                                <Star className="h-5 w-5 text-amber-500 mr-3" />
                                <span className="font-semibold text-gray-900 mr-1">{expert.rating.toFixed(1)}</span> Rating
                            </div>
                            <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                                <Briefcase className="h-5 w-5 text-gray-400 mr-3" />
                                <span className="font-semibold text-gray-900 mr-1">{expert.experience} Yrs</span> Experience
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Col: Booking Flow */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                            <CalendarIcon className="h-6 w-6 text-primary-500 mr-2" />
                            Select a Date
                        </h2>
                        <div className="flex overflow-x-auto pb-6 pt-2 px-2 -mx-2 gap-3 hide-scrollbar">
                            {dates.map((date) => {
                                const isSelected = format(date, 'yyyy-MM-dd') === formattedSelectedDate;
                                return (
                                    <button
                                        key={date.toString()}
                                        onClick={() => {
                                            setSelectedDate(date);
                                            setSelectedSlot('');
                                        }}
                                        className={`flex flex-col items-center justify-center min-w-[80px] p-4 rounded-2xl transition-all duration-200 ${
                                            isSelected
                                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 ring-2 ring-primary-600 ring-offset-2'
                                                : 'bg-white border border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50'
                                        }`}
                                    >
                                        <span className="text-xs font-medium uppercase tracking-wider opacity-80 mb-1">{format(date, 'EEE')}</span>
                                        <span className="text-2xl font-bold">{format(date, 'd')}</span>
                                        <span className="text-xs opacity-80 mt-1">{format(date, 'MMM')}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                            <Clock className="h-6 w-6 text-primary-500 mr-2" />
                            Available Time Slots
                        </h2>
                        {expert.availableSlots && expert.availableSlots.length > 0 ? (
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 p-1 -m-1">
                                {expert.availableSlots.map((slot) => {
                                    const isBooked = bookedSlotsOnDate.includes(slot);
                                    const isSelected = selectedSlot === slot;
                                    return (
                                        <button
                                            key={slot}
                                            disabled={isBooked}
                                            onClick={() => setSelectedSlot(slot)}
                                            className={`py-3 px-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                                                isBooked
                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-100 border line-through'
                                                    : isSelected
                                                        ? 'bg-primary-600 text-white shadow-md border-transparent ring-2 ring-primary-600 ring-offset-2'
                                                        : 'bg-white border border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-700'
                                            }`}
                                        >
                                            {slot}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-gray-500 italic bg-gray-50 p-4 rounded-xl text-center">No time slots available for this expert.</p>
                        )}
                        {formErrors.slot && <p className="mt-3 text-sm text-red-600 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{formErrors.slot}</p>}
                    </div>

                    {selectedSlot && (
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 animate-slide-up">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <User className="h-6 w-6 text-primary-500 mr-2" />
                                Your Details
                            </h2>
                            
                            {bookingSuccess && (
                                <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-4 rounded-2xl flex items-center shadow-sm">
                                    <CheckCircle2 className="h-6 w-6 mr-3 text-green-500 flex-shrink-0" />
                                    <span className="font-medium">{bookingSuccess}</span>
                                </div>
                            )}

                            {error && (
                                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl flex items-center shadow-sm">
                                    <AlertCircle className="h-5 w-5 mr-3 text-red-500 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleBooking} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className={`block w-full rounded-xl py-3 px-4 shadow-sm focus:ring-primary-500 focus:border-primary-500 transition-shadow ${
                                                formErrors.name ? 'border-red-300 ring-red-300 focus:ring-red-500 bg-red-50' : 'border-gray-300 bg-white'
                                            } border`}
                                        />
                                        {formErrors.name && <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Mail className="w-4 h-4 mr-1 text-gray-400"/> Email Address *</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className={`block w-full rounded-xl py-3 px-4 shadow-sm focus:ring-primary-500 focus:border-primary-500 transition-shadow ${
                                                formErrors.email ? 'border-red-300 ring-red-300 focus:ring-red-500 bg-red-50' : 'border-gray-300 bg-white'
                                            } border`}
                                        />
                                        {formErrors.email && <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>}
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Phone className="w-4 h-4 mr-1 text-gray-400"/> Phone Number *</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className={`block w-full rounded-xl py-3 px-4 shadow-sm focus:ring-primary-500 focus:border-primary-500 transition-shadow ${
                                                formErrors.phone ? 'border-red-300 ring-red-300 focus:ring-red-500 bg-red-50' : 'border-gray-300 bg-white'
                                            } border`}
                                        />
                                        {formErrors.phone && <p className="mt-1 text-sm text-red-600">{formErrors.phone}</p>}
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                                        <textarea
                                            name="notes"
                                            rows="3"
                                            value={formData.notes}
                                            onChange={handleInputChange}
                                            className="block w-full rounded-xl border-gray-300 py-3 px-4 shadow-sm focus:ring-primary-500 focus:border-primary-500 border bg-white transition-shadow"
                                            placeholder="Tell the expert what you want to discuss..."
                                        ></textarea>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-lg font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:-translate-y-0.5"
                                >
                                    Confirm Booking for {selectedSlot}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

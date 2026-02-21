import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExperts } from '../lib/api';
import { Search, Star, Loader2, User } from 'lucide-react';

const CATEGORIES = ['All', 'Technology', 'Health', 'Finance', 'Education'];

export default function ExpertList() {
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [category, setCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchExperts = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getExperts({ category, search, page });
            setExperts(data.experts);
            setTotalPages(data.pages);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch experts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperts();
    }, [category, search, page]);

    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleCategorySelect = (cat) => {
        setCategory(cat);
        setPage(1);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                <div className="relative flex-1 max-w-md w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-shadow shadow-sm"
                        placeholder="Search experts by name..."
                        value={search}
                        onChange={handleSearch}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => handleCategorySelect(cat)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                category === cat 
                                    ? 'bg-primary-600 text-white shadow-md' 
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-10 w-10 text-primary-600 animate-spin" />
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl shadow-sm text-center">
                    {error}
                </div>
            ) : experts.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <User className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No experts found</h3>
                    <p className="mt-1 text-gray-500">Try adjusting your search criteria or category filter.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {experts.map(expert => (
                            <Link key={expert._id} to={`/experts/${expert._id}`} className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-xl hover:border-primary-200 transition-all duration-300 transform hover:-translate-y-1">
                                <div className="flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-100 to-primary-50 flex items-center justify-center text-primary-600 text-xl font-bold border-2 border-white shadow-sm">
                                            {expert.name.charAt(0)}
                                        </div>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                            {expert.category}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{expert.name}</h3>
                                    <div className="mt-2 text-sm text-gray-500 flex-1">
                                        <p className="flex items-center gap-2 mt-1">
                                            <span className="font-semibold text-gray-700">{expert.experience} years</span> experience
                                        </p>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                                        <div className="flex items-center text-amber-500">
                                            <Star className="h-4 w-4 fill-current" />
                                            <span className="ml-1 text-sm font-semibold text-gray-700">{expert.rating.toFixed(1)}</span>
                                        </div>
                                        <div className="text-sm font-medium text-primary-600 group-hover:underline">
                                            Book Session
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center flex-wrap gap-2 mt-10">
                    <button 
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Previous
                    </button>
                    {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setPage(i + 1)}
                            className={`px-4 py-2 border text-sm font-medium rounded-lg transition-colors ${
                                page === i + 1 
                                    ? 'bg-primary-600 border-primary-600 text-white shadow-sm' 
                                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                            }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button 
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                        className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

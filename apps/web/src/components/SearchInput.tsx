import { Loader2, Search } from 'lucide-react';

interface SearchInputProps {
	query: string;
	setQuery: (query: string) => void;
	handleSearch: (e: React.SubmitEvent) => void;
	loading: boolean;
}

export function SearchInput({ query, setQuery, handleSearch, loading }: SearchInputProps) {
	return (
		<form onSubmit={handleSearch} className="relative">
			<div className="relative">
				<input
					type="text"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="e.g., Who is dating whom?"
					className="w-full pl-12 pr-4 py-4 rounded-xl border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-lg transition-all"
				/>
				<Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
			</div>
			<button
				type="submit"
				disabled={loading || !query.trim()}
				className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
			>
				{loading ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
			</button>
		</form>
	);
}

import { useState } from 'react';
import { type SearchResult, searchArticles } from '../lib/api';

export function useSearch() {
	const [query, setQuery] = useState('');
	const [results, setResults] = useState<SearchResult[]>([]);
	const [loading, setLoading] = useState(false);
	const [searched, setSearched] = useState(false);

	const handleSearch = async (e: React.SubmitEvent) => {
		e.preventDefault();
		if (!query.trim()) return;

		setLoading(true);
		try {
			const data = await searchArticles(query);
			setResults(data);
			setSearched(true);
		} catch (error) {
			console.error('Search failed:', error);
		} finally {
			setLoading(false);
		}
	};

	return {
		query,
		setQuery,
		results,
		loading,
		searched,
		handleSearch,
	};
}

import { type SearchResult } from '../lib/api';
import { ResultItem } from './ResultItem';

interface ResultListProps {
	results: SearchResult[];
	searched: boolean;
}

export function ResultList({ results, searched }: ResultListProps) {
	return (
		<div className="space-y-6">
			{searched && results.length === 0 && (
				<div className="text-center text-gray-500 py-8">
					No results found. Try a different query.
				</div>
			)}

			{results.map((result, index) => (
				<ResultItem key={`${result.url}-${index}`} result={result} />
			))}
		</div>
	);
}

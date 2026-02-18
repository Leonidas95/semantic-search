import { Calendar, Link as LinkIcon } from 'lucide-react';
import type { SearchResult } from '../lib/api';

interface ResultItemProps {
	result: SearchResult;
}

export function ResultItem({ result }: ResultItemProps) {
	const date = new Date(result.published_at).toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	});

	const scorePercentage = Math.round(result.score * 100);
	const scoreColor =
		scorePercentage > 80
			? 'bg-green-100 text-green-700 border-green-200'
			: scorePercentage >= 60
				? 'bg-blue-100 text-blue-700 border-blue-200'
				: 'bg-orange-100 text-orange-700 border-orange-200';

	return (
		<a
			href={result.url}
			target="_blank"
			rel="noopener noreferrer"
			className="group block bg-white p-6 rounded-2xl shadow-sm border border-gray-100/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all duration-300 relative overflow-hidden"
		>
			<div className="flex flex-col gap-3">
				<div className="flex items-start justify-between gap-4">
					<h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
						{result.title}
					</h3>
					<span
						className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold border ${scoreColor}`}
					>
						{scorePercentage}% match
					</span>
				</div>

				<p className="text-gray-600 leading-relaxed text-sm line-clamp-3">{result.snippet}</p>

				<div className="flex items-center gap-4 mt-2 text-xs font-medium text-gray-400">
					<span className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md">
						<LinkIcon size={12} strokeWidth={2.5} />
						<span className="truncate max-w-[150px]">{result.source}</span>
					</span>
					<span className="flex items-center gap-1.5">
						<Calendar size={12} strokeWidth={2.5} />
						{date}
					</span>
				</div>
			</div>
		</a>
	);
}

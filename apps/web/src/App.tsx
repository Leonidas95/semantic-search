import { ResultList } from './components/ResultList';
import { SearchHeader } from './components/SearchHeader';
import { SearchInput } from './components/SearchInput';
import { useSearch } from './hooks/useSearch';

function App() {
	const { query, setQuery, results, loading, searched, handleSearch } = useSearch();

	return (
		<div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<div className="max-w-3xl mx-auto space-y-8">
				<SearchHeader />

				<SearchInput
					query={query}
					setQuery={setQuery}
					handleSearch={handleSearch}
					loading={loading}
				/>

				<ResultList results={results} searched={searched} />
			</div>
		</div>
	);
}

export default App;

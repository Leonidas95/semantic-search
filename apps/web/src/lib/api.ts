import axios from 'axios';

const API_URL = 'http://localhost:3000';

export interface SearchResult {
	title: string;
	url: string;
	source: string;
	published_at: string;
	score: number;
	snippet: string;
}

export const searchArticles = async (query: string): Promise<SearchResult[]> => {
	const response = await axios.get<SearchResult[]>(`${API_URL}/search`, { params: { query } });
	return response.data;
};

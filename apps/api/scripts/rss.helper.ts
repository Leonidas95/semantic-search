import Parser from 'rss-parser';

export interface FeedItem {
	title?: string;
	link?: string;
	content?: string;
	contentSnippet?: string;
	pubDate?: string;
	isoDate?: string;
}

export const fetchFeed = async (url: string): Promise<FeedItem[]> => {
	const parser = new Parser();
	try {
		const feed = await parser.parseURL(url);
		return feed.items.map((item) => ({
			title: item.title,
			link: item.link,
			content: item.content,
			contentSnippet: item.contentSnippet,
			pubDate: item.pubDate,
			isoDate: item.isoDate,
		}));
	} catch (error) {
		console.error(`Error fetching feed ${url}:`, error);
		return [];
	}
};

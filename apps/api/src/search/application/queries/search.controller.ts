import { Controller, Get, Query } from '@nestjs/common';
import { SearchUseCase } from './search.use-case';

class SearchDto {
	query: string;
	limit?: number;
}

@Controller('search')
export class SearchController {
	constructor(private searchUseCase: SearchUseCase) {}

	@Get()
	async search(@Query() searchDto: SearchDto) {
		return this.searchUseCase.execute(searchDto.query, searchDto.limit);
	}
}

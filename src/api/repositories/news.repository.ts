import { Cr1dc_newsesService, Cr1dc_newssourcesService } from '@/generated';
import type { News, NewsSourceItem } from '@/models';
import { anyOf, chunk, quote, unwrap } from '../client/dataverse';
import { toNews, toNewsSource } from '../mappers/news.mapper';

export const newsRepo = {
  listByCountry: async (countryId: string): Promise<News[]> =>
    unwrap(
      await Cr1dc_newsesService.getAll({
        filter: `_cr1dc_country_value eq ${quote(countryId)}`,
        orderBy: ['cr1dc_publishedon desc'],
        top: 1000,
      }),
    ).map(toNews),
  sourcesOf: async (newsId: string): Promise<NewsSourceItem[]> =>
    unwrap(
      await Cr1dc_newssourcesService.getAll({
        filter: `_cr1dc_news_value eq ${quote(newsId)}`,
        orderBy: ['cr1dc_publishedon asc'],
      }),
    ).map(toNewsSource),
  // Relación noticia-medio de varias noticias, para filtrar por medio.
  listSourcesOfNews: async (newsIds: string[]): Promise<NewsSourceItem[]> => {
    const out: NewsSourceItem[] = [];
    for (const ids of chunk(newsIds)) {
      const filter = anyOf('_cr1dc_news_value', ids);
      out.push(...unwrap(await Cr1dc_newssourcesService.getAll({ filter })).map(toNewsSource));
    }
    return out;
  },
};

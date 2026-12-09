import { CATEGORIES } from './workFilters';
export const colors = ['#3678D6','#159D91','#D99B29','#7765C9','#369BBD','#6AA34F','#D46E94','#64748B','#A3AAB6'];
export const categoryColor = (category:string) => colors[CATEGORIES.indexOf(category) >= 0 ? CATEGORIES.indexOf(category) : 7];

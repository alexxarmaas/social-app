export const FAVORITE_PAGE_SIZE=24;
export const MAX_CAR_FAVORITES=500;
export function favoritePage(value:unknown){if(typeof value!=="string"||!/^\d{1,5}$/.test(value))return 1;return Math.max(1,Math.min(Math.ceil(MAX_CAR_FAVORITES/FAVORITE_PAGE_SIZE),Number(value)));}
export function favoritePageUrl(page:number){return page<=1?"/garage/favoritos":"/garage/favoritos?page="+page;}

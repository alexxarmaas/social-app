import {test} from "node:test";
import assert from "node:assert/strict";
import {favoritePage,favoritePageUrl,FAVORITE_PAGE_SIZE,MAX_CAR_FAVORITES} from "../app/lib/favorites";
test("favorite pagination rejects invalid inputs and bounds the requested page",()=>{for(const value of [undefined,"abc","0","-1",["2"],"1.2"])assert.equal(favoritePage(value),1);assert.equal(favoritePage("2"),2);assert.equal(favoritePage("99999"),Math.ceil(MAX_CAR_FAVORITES/FAVORITE_PAGE_SIZE));assert.equal(favoritePageUrl(1),"/garage/favoritos");assert.equal(favoritePageUrl(2),"/garage/favoritos?page=2");});

import { describe, expect, test } from '@jest/globals'
import {
  findRecipes,
  formatMinutes,
  recipePath,
  siteName,
  topTags,
} from '../recipe.js'

const soup = {
  title: 'Tomato Soup',
  authorName: 'Nic',
  tags: ['soup', 'quick'],
  likeCount: 1,
  createdAt: '2026-01-01',
}
const bread = {
  title: 'Cornbread',
  authorName: 'Sam',
  tags: ['baking', 'quick'],
  likeCount: 5,
  createdAt: '2026-02-01',
}
const recipes = [soup, bread]

describe('findRecipes', () => {
  test('shows the newest first by default', () => {
    expect(findRecipes(recipes, {})).toEqual([bread, soup])
  })
  test('sorts by likes', () => {
    expect(findRecipes(recipes, { sort: 'liked' })).toEqual([bread, soup])
    expect(
      findRecipes([{ ...bread, likeCount: 0 }, soup], { sort: 'liked' })[0],
    ).toBe(soup)
  })
  test('needs every word, from the title, tags, or cook', () => {
    expect(findRecipes(recipes, { q: 'TOMATO nic' })).toEqual([soup])
    expect(findRecipes(recipes, { q: 'tomato sam' })).toEqual([])
  })
  test('filters by tag', () => {
    expect(findRecipes(recipes, { tag: 'baking' })).toEqual([bread])
  })
  test('uses the newest first for an unknown sort', () => {
    expect(findRecipes(recipes, { sort: 'nope' })).toEqual([bread, soup])
  })
})

test('topTags puts the most common first, then by name', () => {
  expect(topTags(recipes)).toEqual(['quick', 'baking', 'soup'])
  expect(topTags(recipes, 1)).toEqual(['quick'])
})

test.each([
  [90, '1 hr 30 min'],
  [60, '1 hr'],
  [45, '45 min'],
  [0, null],
  [undefined, null],
])('formatMinutes(%p) is %p', (minutes, text) => {
  expect(formatMinutes(minutes)).toBe(text)
})

test('recipePath ends with the title', () => {
  expect(recipePath({ _id: '1', title: "Nic's Tomato Soup!" })).toBe(
    '/recipes/1/nics-tomato-soup',
  )
})

test('siteName drops the www', () => {
  expect(siteName('https://www.example.com/soup?x=1')).toBe('example.com')
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories, voteField, votesCast, resultsFor, type VoteFlags } from '../lib/voting'

test('old ballots keep their votes and have five unused slots', () => {
  const ticket: VoteFlags = { voted_king: true, voted_queen: true }
  assert.equal(votesCast(ticket), 2)
  assert.equal(categories.length, 7)
  for (const category of categories) ticket[voteField(category)] = true
  assert.equal(votesCast(ticket), 7)
})

test('completed five-category ballots have two independent outfit votes', () => {
  const ticket: VoteFlags = {
    voted_king: true, voted_queen: true, voted_best_couple: true,
    voted_popular_male: true, voted_popular_female: true,
  }
  assert.equal(votesCast(ticket), 5)
  ticket.voted_outfit_male = true
  assert.equal(votesCast(ticket), 6)
  ticket.voted_outfit_female = true
  assert.equal(votesCast(ticket), 7)
})

test('seven separate rankings, including the same name in multiple categories', () => {
  const entries = categories.flatMap((category, index) => [
    { category, name: 'A', votes: index + 2 },
    { category, name: 'B', votes: index % 2 ? 100 : 1 },
  ])
  categories.forEach((category, index) => {
    assert.deepEqual(resultsFor(entries, category), [entries[2 * index + index % 2]])
  })
  assert.deepEqual(resultsFor(entries, 'prince'), [entries[1]])
  assert.deepEqual(resultsFor(entries, 'princess'), [entries[2]])
})

test('skip zero votes and flag ties without picking an arbitrary winner', () => {
  const entries = [3, 3, 1].map(votes => ({ category: 'king' as const, votes }))
  assert.equal(resultsFor(entries, 'king').length, 2)
  assert.deepEqual(resultsFor(entries, 'prince'), [])
  assert.deepEqual(resultsFor([{ category: 'best_couple', votes: 0 }], 'best_couple'), [])
})

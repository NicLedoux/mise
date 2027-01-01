import { beforeEach, expect, jest, test } from '@jest/globals'
import { whileInUse } from '../idle.js'

const page = new EventTarget()
const start = jest.fn()
const stop = jest.fn()
const send = (type) => page.dispatchEvent(new Event(type))

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
  page.hidden = false
})

test('stops after 10 quiet minutes, and starts again with the next touch', () => {
  const end = whileInUse(start, stop, page)
  expect(start).toHaveBeenCalledTimes(1)
  jest.advanceTimersByTime(9 * 60_000)
  send('scroll')
  jest.advanceTimersByTime(9 * 60_000)
  expect(stop).not.toHaveBeenCalled()
  jest.advanceTimersByTime(60_000)
  expect(stop).toHaveBeenCalledTimes(1)
  send('pointermove')
  expect(start).toHaveBeenCalledTimes(2)
  end()
})

test('stops in a hidden tab, and when it ends', () => {
  const end = whileInUse(start, stop, page)
  page.hidden = true
  send('visibilitychange')
  expect(stop).toHaveBeenCalledTimes(1)
  page.hidden = false
  send('visibilitychange')
  end()
  expect(stop).toHaveBeenCalledTimes(2)
  send('keydown')
  expect(start).toHaveBeenCalledTimes(2)
})
